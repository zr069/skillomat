package handlers

import (
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"net/smtp"
	"os"
	"time"

	"github.com/Bauss9/skiller1/backend/internal/auth"
	"github.com/Bauss9/skiller1/backend/internal/database"
	"github.com/Bauss9/skiller1/backend/internal/middleware"
	"github.com/Bauss9/skiller1/backend/internal/utils"
)

type AuthHandler struct {
	db         *database.DB
	jwtManager *auth.JWTManager
}

func NewAuthHandler(db *database.DB, jwtManager *auth.JWTManager) *AuthHandler {
	return &AuthHandler{db: db, jwtManager: jwtManager}
}

// --- Request/Response types ---

type RegisterRequest struct {
	Email    string `json:"email"`
	Username string `json:"username"`
	Password string `json:"password"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type VerifyOTPRequest struct {
	Email string `json:"email"`
	Code  string `json:"code"`
}

type ResendOTPRequest struct {
	Email string `json:"email"`
}

type RefreshRequest struct {
	RefreshToken string `json:"refresh_token"`
}

type AuthResponse struct {
	AccessToken  string      `json:"access_token"`
	RefreshToken string      `json:"refresh_token"`
	User         interface{} `json:"user"`
}

type UserResponse struct {
	ID            string  `json:"id"`
	Email         string  `json:"email"`
	Username      string  `json:"username"`
	EmailVerified bool    `json:"email_verified"`
	Image         *string `json:"image,omitempty"`
	Balance       float64 `json:"balance"`
}

// --- Handlers ---

func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var req RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.Error(w, http.StatusBadRequest, "Ungültige Anfrage")
		return
	}

	if !utils.ValidateEmail(req.Email) {
		utils.Error(w, http.StatusBadRequest, "Ungültige E-Mail-Adresse")
		return
	}
	if !utils.ValidateUsername(req.Username) {
		utils.Error(w, http.StatusBadRequest, "Benutzername muss 3-20 Zeichen lang sein (Buchstaben, Zahlen, Unterstrich)")
		return
	}
	if !utils.ValidatePassword(req.Password) {
		utils.Error(w, http.StatusBadRequest, "Passwort muss mindestens 8 Zeichen lang sein")
		return
	}

	passwordHash, err := auth.HashPassword(req.Password)
	if err != nil {
		log.Printf("ERROR hashing password: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	user, err := h.db.CreateUser(r.Context(), req.Email, req.Username, passwordHash)
	if err != nil {
		if errors.Is(err, database.ErrDuplicateEmail) {
			utils.Error(w, http.StatusConflict, "E-Mail-Adresse wird bereits verwendet")
			return
		}
		if errors.Is(err, database.ErrDuplicateUsername) {
			utils.Error(w, http.StatusConflict, "Benutzername wird bereits verwendet")
			return
		}
		log.Printf("ERROR creating user: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	// Generate and send OTP
	otpCode, err := auth.GenerateOTP(6)
	if err != nil {
		log.Printf("ERROR generating OTP: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	_, err = h.db.CreateOTP(r.Context(), user.ID, otpCode, "email_verification", time.Now().Add(10*time.Minute))
	if err != nil {
		log.Printf("ERROR creating OTP: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	go sendOTPEmail(user.Email, otpCode)

	utils.JSON(w, http.StatusCreated, map[string]interface{}{
		"message": "Registrierung erfolgreich. Bitte überprüfe deine E-Mail für den Bestätigungscode.",
		"user": UserResponse{
			ID:            user.ID,
			Email:         user.Email,
			Username:      user.Username,
			EmailVerified: user.EmailVerified,
			Image:         user.Image,
			Balance:       user.Balance,
		},
	})
}

func (h *AuthHandler) VerifyEmail(w http.ResponseWriter, r *http.Request) {
	var req VerifyOTPRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.Error(w, http.StatusBadRequest, "Ungültige Anfrage")
		return
	}

	user, err := h.db.GetUserByEmail(r.Context(), req.Email)
	if err != nil {
		if errors.Is(err, database.ErrUserNotFound) {
			utils.Error(w, http.StatusNotFound, "Benutzer nicht gefunden")
			return
		}
		log.Printf("ERROR getting user: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if user.EmailVerified {
		utils.Error(w, http.StatusBadRequest, "E-Mail bereits verifiziert")
		return
	}

	_, err = h.db.VerifyOTP(r.Context(), user.ID, req.Code, "email_verification")
	if err != nil {
		if errors.Is(err, database.ErrOTPNotFound) {
			utils.Error(w, http.StatusBadRequest, "Ungültiger oder abgelaufener Code")
			return
		}
		log.Printf("ERROR verifying OTP: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if err := h.db.VerifyUserEmail(r.Context(), user.ID); err != nil {
		log.Printf("ERROR verifying email: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	// Issue tokens after verification
	accessToken, err := h.jwtManager.GenerateAccessToken(user.ID, user.Email, user.Username)
	if err != nil {
		log.Printf("ERROR generating access token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	rawRefresh, hashedRefresh, refreshExpiry, err := h.jwtManager.GenerateRefreshToken()
	if err != nil {
		log.Printf("ERROR generating refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if _, err := h.db.CreateRefreshToken(r.Context(), user.ID, hashedRefresh, refreshExpiry); err != nil {
		log.Printf("ERROR storing refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	utils.JSON(w, http.StatusOK, AuthResponse{
		AccessToken:  accessToken,
		RefreshToken: rawRefresh,
		User: UserResponse{
			ID:            user.ID,
			Email:         user.Email,
			Username:      user.Username,
			EmailVerified: true,
			Image:         user.Image,
			Balance:       user.Balance,
		},
	})
}

func (h *AuthHandler) ResendOTP(w http.ResponseWriter, r *http.Request) {
	var req ResendOTPRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.Error(w, http.StatusBadRequest, "Ungültige Anfrage")
		return
	}

	user, err := h.db.GetUserByEmail(r.Context(), req.Email)
	if err != nil {
		if errors.Is(err, database.ErrUserNotFound) {
			// Don't reveal if email exists
			utils.JSON(w, http.StatusOK, map[string]string{"message": "Falls ein Konto existiert, wurde ein neuer Code gesendet."})
			return
		}
		log.Printf("ERROR getting user: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if user.EmailVerified {
		utils.JSON(w, http.StatusOK, map[string]string{"message": "Falls ein Konto existiert, wurde ein neuer Code gesendet."})
		return
	}

	otpCode, err := auth.GenerateOTP(6)
	if err != nil {
		log.Printf("ERROR generating OTP: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	_, err = h.db.CreateOTP(r.Context(), user.ID, otpCode, "email_verification", time.Now().Add(10*time.Minute))
	if err != nil {
		log.Printf("ERROR creating OTP: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	go sendOTPEmail(user.Email, otpCode)

	utils.JSON(w, http.StatusOK, map[string]string{"message": "Falls ein Konto existiert, wurde ein neuer Code gesendet."})
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.Error(w, http.StatusBadRequest, "Ungültige Anfrage")
		return
	}

	user, err := h.db.GetUserByEmail(r.Context(), req.Email)
	if err != nil {
		if errors.Is(err, database.ErrUserNotFound) {
			utils.Error(w, http.StatusUnauthorized, "Ungültige E-Mail oder Passwort")
			return
		}
		log.Printf("ERROR getting user: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if !auth.CheckPassword(req.Password, user.PasswordHash) {
		utils.Error(w, http.StatusUnauthorized, "Ungültige E-Mail oder Passwort")
		return
	}

	if !user.EmailVerified {
		// Send a new OTP so they can verify
		otpCode, _ := auth.GenerateOTP(6)
		h.db.CreateOTP(r.Context(), user.ID, otpCode, "email_verification", time.Now().Add(10*time.Minute))
		go sendOTPEmail(user.Email, otpCode)

		utils.JSON(w, http.StatusForbidden, map[string]interface{}{
			"error":              "E-Mail nicht verifiziert. Ein neuer Code wurde gesendet.",
			"email_verification": true,
			"email":              user.Email,
		})
		return
	}

	accessToken, err := h.jwtManager.GenerateAccessToken(user.ID, user.Email, user.Username)
	if err != nil {
		log.Printf("ERROR generating access token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	rawRefresh, hashedRefresh, refreshExpiry, err := h.jwtManager.GenerateRefreshToken()
	if err != nil {
		log.Printf("ERROR generating refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if _, err := h.db.CreateRefreshToken(r.Context(), user.ID, hashedRefresh, refreshExpiry); err != nil {
		log.Printf("ERROR storing refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	utils.JSON(w, http.StatusOK, AuthResponse{
		AccessToken:  accessToken,
		RefreshToken: rawRefresh,
		User: UserResponse{
			ID:            user.ID,
			Email:         user.Email,
			Username:      user.Username,
			EmailVerified: user.EmailVerified,
			Image:         user.Image,
			Balance:       user.Balance,
		},
	})
}

func (h *AuthHandler) RefreshToken(w http.ResponseWriter, r *http.Request) {
	var req RefreshRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.Error(w, http.StatusBadRequest, "Ungültige Anfrage")
		return
	}

	hashedToken := auth.HashToken(req.RefreshToken)

	storedToken, err := h.db.GetRefreshToken(r.Context(), hashedToken)
	if err != nil {
		if errors.Is(err, database.ErrTokenNotFound) {
			utils.Error(w, http.StatusUnauthorized, "Ungültiger Refresh-Token")
			return
		}
		log.Printf("ERROR getting refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	// Revoke old refresh token (rotation)
	h.db.RevokeRefreshToken(r.Context(), hashedToken)

	user, err := h.db.GetUserByID(r.Context(), storedToken.UserID)
	if err != nil {
		log.Printf("ERROR getting user for refresh: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	accessToken, err := h.jwtManager.GenerateAccessToken(user.ID, user.Email, user.Username)
	if err != nil {
		log.Printf("ERROR generating access token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	rawRefresh, newHashedRefresh, refreshExpiry, err := h.jwtManager.GenerateRefreshToken()
	if err != nil {
		log.Printf("ERROR generating refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	if _, err := h.db.CreateRefreshToken(r.Context(), user.ID, newHashedRefresh, refreshExpiry); err != nil {
		log.Printf("ERROR storing refresh token: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	utils.JSON(w, http.StatusOK, AuthResponse{
		AccessToken:  accessToken,
		RefreshToken: rawRefresh,
		User: UserResponse{
			ID:            user.ID,
			Email:         user.Email,
			Username:      user.Username,
			EmailVerified: user.EmailVerified,
			Image:         user.Image,
			Balance:       user.Balance,
		},
	})
}

func (h *AuthHandler) Logout(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		utils.Error(w, http.StatusUnauthorized, "Nicht authentifiziert")
		return
	}

	// Revoke all refresh tokens for this user
	if err := h.db.RevokeAllUserTokens(r.Context(), claims.UserID); err != nil {
		log.Printf("ERROR revoking tokens: %v", err)
	}

	utils.JSON(w, http.StatusOK, map[string]string{"message": "Erfolgreich abgemeldet"})
}

func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		utils.Error(w, http.StatusUnauthorized, "Nicht authentifiziert")
		return
	}

	user, err := h.db.GetUserByID(r.Context(), claims.UserID)
	if err != nil {
		log.Printf("ERROR getting user: %v", err)
		utils.Error(w, http.StatusInternalServerError, "Interner Serverfehler")
		return
	}

	utils.JSON(w, http.StatusOK, UserResponse{
		ID:            user.ID,
		Email:         user.Email,
		Username:      user.Username,
		EmailVerified: user.EmailVerified,
		Image:         user.Image,
		Balance:       user.Balance,
	})
}

// --- Email ---

func sendOTPEmail(to, code string) {
	smtpHost := os.Getenv("SMTP_HOST")
	smtpPort := os.Getenv("SMTP_PORT")
	smtpUser := os.Getenv("SMTP_USER")
	smtpPass := os.Getenv("SMTP_PASS")
	fromEmail := os.Getenv("SMTP_FROM")

	if smtpHost == "" {
		log.Printf("SMTP not configured — OTP for %s: %s", to, code)
		return
	}

	subject := "Skiller1 – Dein Bestätigungscode"
	htmlBody := fmt.Sprintf(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background:#0b1320; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%%" cellpadding="0" cellspacing="0" style="background:#0b1320; padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%%" cellpadding="0" cellspacing="0" style="max-width:480px; background:#111827; border-radius:16px; overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:32px 32px 24px; text-align:center; border-bottom:1px solid #1f2937;">
              <span style="font-size:28px; font-weight:900; color:#fff; letter-spacing:2px;">SKILLER1</span>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 8px; font-size:22px; font-weight:700; color:#fff;">Dein Bestätigungscode</h1>
              <p style="margin:0 0 24px; font-size:15px; color:#9ca3af; line-height:1.5;">
                Gib diesen Code ein, um deine E-Mail-Adresse zu bestätigen:
              </p>
              <!-- Code Box -->
              <div style="background:#1c1c2e; border:1px solid #2a2a3e; border-radius:12px; padding:20px; text-align:center; margin-bottom:24px;">
                <span style="font-size:32px; font-weight:700; letter-spacing:8px; color:#00c8ff;">%s</span>
              </div>
              <p style="margin:0; font-size:13px; color:#6b7280; line-height:1.5;">
                Der Code ist <strong style="color:#fff;">10 Minuten</strong> gültig.<br>
                Falls du diesen Code nicht angefordert hast, ignoriere diese E-Mail.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px; background:#0d1117; text-align:center;">
              <p style="margin:0 0 8px; font-size:13px; color:#6b7280;">
                © 2024 Skiller1. Alle Rechte vorbehalten.
              </p>
              <p style="margin:0; font-size:12px; color:#4b5563;">
                <a href="https://skiller1.com/terms" style="color:#00c8ff; text-decoration:none;">AGB</a>
                &nbsp;·&nbsp;
                <a href="https://skiller1.com/privacy" style="color:#00c8ff; text-decoration:none;">Datenschutz</a>
                &nbsp;·&nbsp;
                <a href="https://skiller1.com/support" style="color:#00c8ff; text-decoration:none;">Support</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`, code)

	msg := fmt.Sprintf("From: %s\r\nTo: %s\r\nSubject: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n%s",
		fromEmail, to, subject, htmlBody)

	auth := smtp.PlainAuth("", smtpUser, smtpPass, smtpHost)
	err := smtp.SendMail(smtpHost+":"+smtpPort, auth, fromEmail, []string{to}, []byte(msg))
	if err != nil {
		log.Printf("ERROR sending OTP email to %s: %v", to, err)
	}
}
