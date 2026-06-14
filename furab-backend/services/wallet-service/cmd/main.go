// Package main is the entry point for wallet-service.
package main

import (
	"context"
	"database/sql"
	"log"
	"net/http"
	"time"

	"furab-backend/services/wallet-service/internal/handler"
	"furab-backend/services/wallet-service/internal/repository"
	"furab-backend/services/wallet-service/internal/service"
	"furab-backend/shared/config"
	sharedlogger "furab-backend/shared/logger"
	"furab-backend/shared/utils"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
	_ "github.com/jackc/pgx/v5/stdlib"
	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
)

func main() {
	cfg := config.Load("wallet-service")
	logger := sharedlogger.New(cfg.ServiceName, cfg.Environment)

	// Initialize OpenTelemetry
	shutdown, err := utils.InitTracer(cfg.ServiceName)
	if err != nil {
		logger.Error("failed to initialize tracer", "error", err)
	} else if shutdown != nil {
		defer shutdown(context.Background())
		logger.Info("opentelemetry tracer initialized")
	}

	logger.Info("starting wallet-service", "port", cfg.ServerPort)

	db, err := sql.Open("pgx", cfg.DatabaseURL())
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	defer db.Close()

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(5 * time.Minute)

	if err := db.PingContext(context.Background()); err != nil {
		log.Fatalf("failed to ping database: %v", err)
	}
	logger.Info("connected to database")

	// Setup router
	r := chi.NewRouter()
	r.Use(chimiddleware.Logger)
	r.Use(chimiddleware.Recoverer)
	r.Use(chimiddleware.Timeout(30 * time.Second))

	// Register routes
	repo := repository.NewPostgresWalletRepository(db)
	svc := service.NewWalletService(repo)
	h := handler.NewWalletHandler(svc)
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		utils.SuccessResponse(w, http.StatusOK, map[string]string{"status": "healthy", "service": "wallet-service"})
	})
	h.RegisterRoutes(r)

	// Start server
	logger.Info("server listening", "address", cfg.ServerAddr())
	if err := http.ListenAndServe(cfg.ServerAddr(), otelhttp.NewHandler(r, cfg.ServiceName)); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
