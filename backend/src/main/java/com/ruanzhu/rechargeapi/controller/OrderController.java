package com.ruanzhu.rechargeapi.controller;

import com.ruanzhu.rechargeapi.common.ApiResponse;
import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.dto.CallbackRequest;
import com.ruanzhu.rechargeapi.dto.CreateOrderRequest;
import com.ruanzhu.rechargeapi.dto.OrderResponse;
import com.ruanzhu.rechargeapi.dto.RechargeItemResponse;
import com.ruanzhu.rechargeapi.service.CallbackService;
import com.ruanzhu.rechargeapi.service.CurrentUserService;
import com.ruanzhu.rechargeapi.service.OrderService;
import com.ruanzhu.rechargeapi.service.RechargeItemService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class OrderController {

    private final RechargeItemService itemService;
    private final OrderService orderService;
    private final CallbackService callbackService;
    private final CurrentUserService currentUserService;

    public OrderController(RechargeItemService itemService, OrderService orderService, CallbackService callbackService, CurrentUserService currentUserService) {
        this.itemService = itemService;
        this.orderService = orderService;
        this.callbackService = callbackService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/recharge-items")
    public ApiResponse<List<RechargeItemResponse>> rechargeItems() {
        return ApiResponse.success(itemService.listItems());
    }

    @PostMapping("/create-order")
    public ApiResponse<OrderResponse> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        AppUser user = currentUserService.requireCurrentUser();
        return ApiResponse.success("订单创建成功", orderService.createOrder(user, request));
    }

    @GetMapping("/query-order")
    public ApiResponse<List<OrderResponse>> queryOrder(@RequestParam(value = "tradeNo", required = false) String tradeNo) {
        AppUser user = currentUserService.requireCurrentUser();
        return ApiResponse.success(orderService.listOrders(user, tradeNo));
    }

    @DeleteMapping("/orders/{orderId}")
    public ApiResponse<Void> deleteOrder(@PathVariable Long orderId) {
        AppUser user = currentUserService.requireCurrentUser();
        orderService.deleteOrder(user, orderId);
        return ApiResponse.success("订单已删除", null);
    }

    @PostMapping("/callback")
    public ApiResponse<OrderResponse> callback(@Valid @RequestBody CallbackRequest request) {
        return ApiResponse.success("回调处理成功", callbackService.handleCallback(request));
    }
}
