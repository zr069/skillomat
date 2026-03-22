package database

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/Bauss9/skiller1/backend/internal/models"
	"github.com/jackc/pgx/v5"
)

var ErrOTPNotFound = errors.New("otp not found")

func (db *DB) CreateOTP(ctx context.Context, userID, code, purpose string, expiresAt time.Time) (*models.OTP, error) {
	// Invalidate any existing unused OTPs for this user and purpose
	_, err := db.Pool.Exec(ctx,
		`UPDATE otps SET used = TRUE WHERE user_id = $1 AND purpose = $2 AND used = FALSE`,
		userID, purpose,
	)
	if err != nil {
		return nil, fmt.Errorf("invalidate old otps: %w", err)
	}

	var otp models.OTP
	err = db.Pool.QueryRow(ctx,
		`INSERT INTO otps (user_id, code, purpose, expires_at)
		 VALUES ($1, $2, $3, $4)
		 RETURNING id, user_id, code, purpose, expires_at, used, created_at`,
		userID, code, purpose, expiresAt,
	).Scan(&otp.ID, &otp.UserID, &otp.Code, &otp.Purpose, &otp.ExpiresAt, &otp.Used, &otp.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("insert otp: %w", err)
	}

	return &otp, nil
}

func (db *DB) VerifyOTP(ctx context.Context, userID, code, purpose string) (*models.OTP, error) {
	var otp models.OTP
	err := db.Pool.QueryRow(ctx,
		`SELECT id, user_id, code, purpose, expires_at, used, created_at
		 FROM otps
		 WHERE user_id = $1 AND code = $2 AND purpose = $3 AND used = FALSE AND expires_at > NOW()
		 ORDER BY created_at DESC
		 LIMIT 1`,
		userID, code, purpose,
	).Scan(&otp.ID, &otp.UserID, &otp.Code, &otp.Purpose, &otp.ExpiresAt, &otp.Used, &otp.CreatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrOTPNotFound
		}
		return nil, fmt.Errorf("verify otp: %w", err)
	}

	// Mark as used
	_, err = db.Pool.Exec(ctx, `UPDATE otps SET used = TRUE WHERE id = $1`, otp.ID)
	if err != nil {
		return nil, fmt.Errorf("mark otp used: %w", err)
	}

	return &otp, nil
}
