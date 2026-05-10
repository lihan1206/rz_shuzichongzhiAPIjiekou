package com.ruanzhu.rechargeapi.dto;

import com.ruanzhu.rechargeapi.domain.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderResponse(
        Long id,
        String orderNo,
        String tradeNo,
        Long itemId,
        String itemDescription,
        BigDecimal amount,
        BigDecimal price,
        String paymentMethod,
        OrderStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        LocalDateTime paidAt
) {
}
