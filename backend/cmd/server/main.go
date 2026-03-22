package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/Bauss9/skiller1/backend/internal/auth"
	"github.com/Bauss9/skiller1/backend/internal/database"
	"github.com/Bauss9/skiller1/backend/internal/handlers"
	"github.com/Bauss9/skiller1/backend/internal/middleware"
)

func main() {
	// Config
	port := getEnv("PORT", "8080")
	dbURL := getEnv("DATABASE_URL", "postgres://skiller1:skiller1@localhost:5432/skiller1?sslmode=disable")
	jwtSecret := getEnv("JWT_SECRET", "")
	allowedOrigins := strings.Split(getEnv("CORS_ORIGINS", "http://localhost:3000"), ",")

	if jwtSecret == "" {
		log.Fatal("JWT_SECRET environment variable is required")
	}

	// Database
	db, err := database.New(dbURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	log.Println("Connected to PostgreSQL")

	// Run migrations
	if err := db.RunMigrations(context.Background()); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}
	log.Println("Migrations complete")

	// JWT Manager: 15min access, 7 day refresh
	jwtManager := auth.NewJWTManager(jwtSecret, 15*time.Minute, 7*24*time.Hour)

	// Handlers
	authHandler := handlers.NewAuthHandler(db, jwtManager)

	// Router
	mux := http.NewServeMux()

	// Public auth routes
	mux.HandleFunc("POST /api/auth/register", authHandler.Register)
	mux.HandleFunc("POST /api/auth/login", authHandler.Login)
	mux.HandleFunc("POST /api/auth/verify-email", authHandler.VerifyEmail)
	mux.HandleFunc("POST /api/auth/resend-otp", authHandler.ResendOTP)
	mux.HandleFunc("POST /api/auth/refresh", authHandler.RefreshToken)

	// Protected routes
	mux.Handle("POST /api/auth/logout", middleware.AuthMiddleware(jwtManager)(http.HandlerFunc(authHandler.Logout)))
	mux.Handle("GET /api/auth/me", middleware.AuthMiddleware(jwtManager)(http.HandlerFunc(authHandler.Me)))

	// Health check
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ok"}`))
	})

	// Apply global middleware
	var handler http.Handler = mux
	handler = middleware.CORS(allowedOrigins)(handler)
	handler = middleware.RateLimit(100, time.Minute)(handler)

	server := &http.Server{
		Addr:         ":" + port,
		Handler:      handler,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Graceful shutdown
	go func() {
		log.Printf("Server starting on :%s", port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server failed: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	log.Println("Server stopped")
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
