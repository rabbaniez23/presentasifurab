// Package handler provides HTTP handlers for food-order-service.
package handler

import (
	"encoding/json"
	"net/http"
	"strconv"

	"furab-backend/services/food-order-service/internal/model"
	"furab-backend/services/food-order-service/internal/service"
	"furab-backend/shared/utils"

	"github.com/go-chi/chi/v5"
)

// FoodOrderHandler handles HTTP requests for food-order-service.
type FoodOrderHandler struct {
	service service.FoodOrderService
}

// NewFoodOrderHandler creates a new FoodOrderHandler.
func NewFoodOrderHandler(svc service.FoodOrderService) *FoodOrderHandler {
	return &FoodOrderHandler{service: svc}
}

// RegisterRoutes registers all food-order-service routes.
func (h *FoodOrderHandler) RegisterRoutes(r chi.Router) {
	r.Route("/api/v1/foodorders", func(r chi.Router) {
		r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
			utils.SuccessResponse(w, http.StatusOK, map[string]string{
				"status":  "healthy",
				"service": "food-order-service",
			})
		})
		r.Post("/", h.CreateOrder)
		r.Get("/{orderID}", h.GetOrder)
		r.Put("/{orderID}/confirm", h.MerchantConfirm)
		r.Put("/{orderID}/preparing", h.StartPreparing)
		r.Put("/{orderID}/ready", h.MarkReady)
		r.Put("/{orderID}/assign", h.AssignDriver)
		r.Put("/{orderID}/picked-up", h.PickedUp)
		r.Put("/{orderID}/complete", h.CompleteOrder)
		r.Put("/{orderID}/cancel", h.CancelOrder)
		r.Get("/user/{userID}", h.GetUserOrders)
	})
}

// CreateOrder handles POST /api/v1/foodorders/
func (h *FoodOrderHandler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	var req model.CreateFoodOrderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.ErrorResponse(w, http.StatusBadRequest, "invalid request body: "+err.Error())
		return
	}

	order, err := h.service.CreateOrder(r.Context(), &req)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusCreated, order)
}

// GetOrder handles GET /api/v1/foodorders/{orderID}
func (h *FoodOrderHandler) GetOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	order, err := h.service.GetOrder(r.Context(), orderID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// MerchantConfirm handles PUT /api/v1/foodorders/{orderID}/confirm
func (h *FoodOrderHandler) MerchantConfirm(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	order, err := h.service.MerchantConfirm(r.Context(), orderID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// StartPreparing handles PUT /api/v1/foodorders/{orderID}/preparing
func (h *FoodOrderHandler) StartPreparing(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	order, err := h.service.StartPreparing(r.Context(), orderID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// MarkReady handles PUT /api/v1/foodorders/{orderID}/ready
func (h *FoodOrderHandler) MarkReady(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	order, err := h.service.MarkReady(r.Context(), orderID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// AssignDriver handles PUT /api/v1/foodorders/{orderID}/assign
func (h *FoodOrderHandler) AssignDriver(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	var req struct {
		DriverID string `json:"driver_id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.ErrorResponse(w, http.StatusBadRequest, "invalid request body: "+err.Error())
		return
	}
	if req.DriverID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "driver_id is required")
		return
	}

	order, err := h.service.AssignDriver(r.Context(), orderID, req.DriverID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// PickedUp handles PUT /api/v1/foodorders/{orderID}/picked-up
func (h *FoodOrderHandler) PickedUp(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	order, err := h.service.PickedUp(r.Context(), orderID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// CompleteOrder handles PUT /api/v1/foodorders/{orderID}/complete
func (h *FoodOrderHandler) CompleteOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	order, err := h.service.CompleteOrder(r.Context(), orderID)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// CancelOrder handles PUT /api/v1/foodorders/{orderID}/cancel
func (h *FoodOrderHandler) CancelOrder(w http.ResponseWriter, r *http.Request) {
	orderID := chi.URLParam(r, "orderID")
	if orderID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "order ID is required")
		return
	}

	var req model.CancelFoodOrderRequest
	_ = json.NewDecoder(r.Body).Decode(&req)

	order, err := h.service.CancelOrder(r.Context(), orderID, &req)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.SuccessResponse(w, http.StatusOK, order)
}

// GetUserOrders handles GET /api/v1/foodorders/user/{userID}
func (h *FoodOrderHandler) GetUserOrders(w http.ResponseWriter, r *http.Request) {
	userID := chi.URLParam(r, "userID")
	if userID == "" {
		utils.ErrorResponse(w, http.StatusBadRequest, "user ID is required")
		return
	}

	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	page, _ := strconv.Atoi(r.URL.Query().Get("page"))

	if limit <= 0 {
		limit = 10
	}
	if page <= 0 {
		page = 1
	}
	offset := (page - 1) * limit

	orders, total, err := h.service.GetUserOrders(r.Context(), userID, limit, offset)
	if err != nil {
		h.handleServiceError(w, err)
		return
	}

	utils.PaginatedSuccessResponse(w, orders, page, limit, total)
}

// handleServiceError maps service errors to HTTP responses.
func (h *FoodOrderHandler) handleServiceError(w http.ResponseWriter, err error) {
	switch err {
	case service.ErrOrderNotFound:
		utils.ErrorResponse(w, http.StatusNotFound, "order not found")
	case service.ErrInvalidRequest:
		utils.ErrorResponse(w, http.StatusBadRequest, err.Error())
	case service.ErrInvalidTransition:
		utils.ErrorResponse(w, http.StatusUnprocessableEntity, "invalid status transition")
	case service.ErrDriverAlreadyAssigned:
		utils.ErrorResponse(w, http.StatusConflict, "driver already assigned")
	default:
		utils.ErrorResponse(w, http.StatusInternalServerError, err.Error())
	}
}
