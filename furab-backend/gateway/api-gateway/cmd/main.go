package main

import (
	"context"
	"log"
	"net/http"

	"furab-backend/gateway/api-gateway/internal/router"
	"furab-backend/shared/config"
	sharedlogger "furab-backend/shared/logger"
	"furab-backend/shared/utils"

	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
)

func main() {
	cfg := config.Load("api-gateway")
	logger := sharedlogger.New(cfg.ServiceName, cfg.Environment)

	// Initialize OpenTelemetry
	shutdown, err := utils.InitTracer(cfg.ServiceName)
	if err != nil {
		logger.Error("failed to initialize tracer", "error", err)
	} else if shutdown != nil {
		defer shutdown(context.Background())
		logger.Info("opentelemetry tracer initialized")
	}

	logger.Info("starting api-gateway", "port", cfg.ServerPort)

	r := router.NewRouter()

	// Wrap router with OTel HTTP handler
	otelHandler := otelhttp.NewHandler(r, "api-gateway")

	logger.Info("api-gateway listening", "address", cfg.ServerAddr())
	if err := http.ListenAndServe(cfg.ServerAddr(), otelHandler); err != nil {
		log.Fatalf("api-gateway error: %v", err)
	}
}

