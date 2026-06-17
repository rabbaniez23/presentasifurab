// Package router provides the API Gateway routing configuration.
package router

import (
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"sync"
	"time"

	"furab-backend/shared/utils"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp"
)

// Service registry maps service names to their base URLs.
var serviceRegistry = map[string]string{
	"auth":         getServiceURL("AUTH_SERVICE_URL", "http://localhost:8081"),
	"otp":          getServiceURL("OTP_SERVICE_URL", "http://localhost:8082"),
	"user":         getServiceURL("USER_SERVICE_URL", "http://localhost:8083"),
	"driver":       getServiceURL("DRIVER_SERVICE_URL", "http://localhost:8084"),
	"ride-order":   getServiceURL("RIDE_ORDER_SERVICE_URL", "http://localhost:8085"),
	"food-order":   getServiceURL("FOOD_ORDER_SERVICE_URL", "http://localhost:8086"),
	"cart":         getServiceURL("CART_SERVICE_URL", "http://localhost:8087"),
	"matching":     getServiceURL("MATCHING_SERVICE_URL", "http://localhost:8088"),
	"payment":      getServiceURL("PAYMENT_SERVICE_URL", "http://localhost:8089"),
	"wallet":       getServiceURL("WALLET_SERVICE_URL", "http://localhost:8090"),
	"settlement":   getServiceURL("SETTLEMENT_SERVICE_URL", "http://localhost:8091"),
	"pricing":      getServiceURL("PRICING_SERVICE_URL", "http://localhost:8092"),
	"promo":        getServiceURL("PROMO_SERVICE_URL", "http://localhost:8093"),
	"location":     getServiceURL("LOCATION_SERVICE_URL", "http://localhost:8094"),
	"chat":         getServiceURL("CHAT_SERVICE_URL", "http://localhost:8095"),
	"notification": getServiceURL("NOTIFICATION_SERVICE_URL", "http://localhost:8096"),
	"email":        getServiceURL("EMAIL_SERVICE_URL", "http://localhost:8097"),
	"emergency":    getServiceURL("EMERGENCY_SERVICE_URL", "http://localhost:8098"),
	"merchant":     getServiceURL("MERCHANT_SERVICE_URL", "http://localhost:8099"),
	"menu":         getServiceURL("MENU_SERVICE_URL", "http://localhost:8100"),
	"rating":       getServiceURL("RATING_SERVICE_URL", "http://localhost:8101"),
	"review":       getServiceURL("REVIEW_SERVICE_URL", "http://localhost:8102"),
	"audit-log":    getServiceURL("AUDIT_LOG_SERVICE_URL", "http://localhost:8103"),
}

// NewRouter creates a new chi router with all API routes configured.
func NewRouter() *chi.Mux {
	r := chi.NewRouter()

	// Register middleware before defining any routes
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.Timeout(60 * time.Second))

	// Health check
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		utils.SuccessResponse(w, http.StatusOK, map[string]string{
			"status":  "healthy",
			"service": "api-gateway",
		})
	})

	// Version endpoint
	r.Get("/version", func(w http.ResponseWriter, r *http.Request) {
		utils.SuccessResponse(w, http.StatusOK, map[string]string{
			"service":     "api-gateway",
			"version":     "1.0.0",
			"environment": "demo",
		})
	})

	// Aggregated health check
	r.Get("/health/all", func(w http.ResponseWriter, req *http.Request) {
		type serviceStatus struct {
			name   string
			status string
		}

		statusChan := make(chan serviceStatus, len(serviceRegistry))
		var wg sync.WaitGroup

		client := &http.Client{
			Timeout: 3 * time.Second,
		}

		for name, baseURL := range serviceRegistry {
			wg.Add(1)
			go func(name, baseURL string) {
				defer wg.Done()

				req, err := http.NewRequestWithContext(req.Context(), "GET", baseURL+"/health", nil)
				if err != nil {
					statusChan <- serviceStatus{name: name, status: "DOWN"}
					return
				}

				resp, err := client.Do(req)
				if err != nil {
					if netErr, ok := err.(interface{ Timeout() bool }); ok && netErr.Timeout() {
						statusChan <- serviceStatus{name: name, status: "TIMEOUT"}
					} else {
						statusChan <- serviceStatus{name: name, status: "DOWN"}
					}
					return
				}
				defer resp.Body.Close()

				if resp.StatusCode == http.StatusOK {
					statusChan <- serviceStatus{name: name, status: "UP"}
				} else {
					statusChan <- serviceStatus{name: name, status: "DOWN"}
				}
			}(name, baseURL)
		}

		wg.Wait()
		close(statusChan)

		results := make(map[string]string)
		for res := range statusChan {
			results[res.name] = res.status
		}

		utils.SuccessResponse(w, http.StatusOK, results)
	})

	// Helper to register both slash and wildcard routes
	registerProxy := func(router chi.Router, path string, serviceName string) {
		handler := proxyTo(serviceName)
		router.Handle(path, handler)
		router.Handle(path+"/*", handler)
	}

	// Route to microservices
	r.Route("/api/v1", func(r chi.Router) {
		registerProxy(r, "/auth", "auth")
		registerProxy(r, "/otp", "otp")
		registerProxy(r, "/users", "user")
		registerProxy(r, "/drivers", "driver")
		registerProxy(r, "/rides", "ride-order")
		registerProxy(r, "/foodorders", "food-order")
		registerProxy(r, "/carts", "cart")
		registerProxy(r, "/matchs", "matching")
		registerProxy(r, "/payments", "payment")
		registerProxy(r, "/wallets", "wallet")
		registerProxy(r, "/settlements", "settlement")
		registerProxy(r, "/prices", "pricing")
		registerProxy(r, "/promos", "promo")
		registerProxy(r, "/locations", "location")
		registerProxy(r, "/chats", "chat")
		registerProxy(r, "/notifications", "notification")
		registerProxy(r, "/emails", "email")
		registerProxy(r, "/emergencys", "emergency")
		registerProxy(r, "/merchants", "merchant")
		registerProxy(r, "/menus", "menu")
		registerProxy(r, "/ratings", "rating")
		registerProxy(r, "/reviews", "review")
		registerProxy(r, "/audit", "audit-log")
	})

	return r
}

// proxyTo creates a reverse proxy handler for the given service.
func proxyTo(serviceName string) http.Handler {
	targetURL, exists := serviceRegistry[serviceName]
	if !exists {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			utils.ErrorResponse(w, http.StatusBadGateway, "service not found: "+serviceName)
		})
	}

	target, err := url.Parse(targetURL)
	if err != nil {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			utils.ErrorResponse(w, http.StatusInternalServerError, "invalid service URL")
		})
	}

	proxy := httputil.NewSingleHostReverseProxy(target)
	proxy.Transport = otelhttp.NewTransport(http.DefaultTransport)
	return proxy
}

// getServiceURL reads a service URL from environment or returns default.
func getServiceURL(envKey, defaultURL string) string {
	if url := os.Getenv(envKey); url != "" {
		return url
	}
	return defaultURL
}
