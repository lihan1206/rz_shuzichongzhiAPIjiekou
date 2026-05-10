package com.ruanzhu.rechargeapi.service;

import com.ruanzhu.rechargeapi.common.AppException;
import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.domain.OrderStatus;
import com.ruanzhu.rechargeapi.domain.RechargeOrder;
import com.ruanzhu.rechargeapi.dto.BalanceResponse;
import com.ruanzhu.rechargeapi.dto.CallbackRequest;
import com.ruanzhu.rechargeapi.dto.OrderResponse;
import com.ruanzhu.rechargeapi.repository.AppUserRepository;
import com.ruanzhu.rechargeapi.repository.RechargeOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class CallbackService {

    private final RechargeOrderRepository orderRepository;
    private final AppUserRepository userRepository;

    public CallbackService(RechargeOrderRepository orderRepository, AppUserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse handleCallback(CallbackRequest request) {
        RechargeOrder order = orderRepository.findByTradeNo(request.tradeNo())
                .orElseThrow(() -> new AppException("交易号不存在"));
        String status = request.status().trim().toUpperCase();
        if (order.getStatus() == OrderStatus.SUCCESS) {
            order.setPaymentMethod(request.paymentMethod() == null || request.paymentMethod().isBlank()
                    ? order.getPaymentMethod()
                    : request.paymentMethod().trim());
            order.setCallbackPayload(request.callbackPayload());
            order = orderRepository.save(order);
            return toResponse(order);
        }
        if ("SUCCESS".equals(status)) {
            AppUser user = order.getUser();
            user.setBalance(user.getBalance().add(order.getAmount()));
            userRepository.save(user);
            order.setStatus(OrderStatus.SUCCESS);
            order.setPaidAt(LocalDateTime.now());
        } else if ("FAILED".equals(status)) {
            order.setStatus(OrderStatus.FAILED);
        } else if ("PENDING".equals(status)) {
            order.setStatus(OrderStatus.PENDING);
        } else {
            throw new AppException("回调状态不合法");
        }
        order.setPaymentMethod(request.paymentMethod() == null || request.paymentMethod().isBlank()
                ? order.getPaymentMethod()
                : request.paymentMethod().trim());
        order.setCallbackPayload(request.callbackPayload());
        order = orderRepository.save(order);
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public BalanceResponse getBalance(AppUser user) {
        return new BalanceResponse(user.getId(), user.getUsername(), user.getBalance(), user.getCreatedAt());
    }

    private OrderResponse toResponse(RechargeOrder order) {
        return new OrderResponse(
                order.getId(),
                order.getOrderNo(),
                order.getTradeNo(),
                order.getItem().getId(),
                order.getItem().getDescription(),
                order.getAmount(),
                order.getPrice(),
                order.getPaymentMethod(),
                order.getStatus(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getPaidAt()
        );
    }
}
