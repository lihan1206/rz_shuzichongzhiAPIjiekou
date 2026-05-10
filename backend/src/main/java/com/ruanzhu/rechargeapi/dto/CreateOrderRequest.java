package com.ruanzhu.rechargeapi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateOrderRequest(
        @NotNull(message = "充值项目不能为空")
        Long itemId,
        @NotBlank(message = "支付方式不能为空")
        String paymentMethod
) {
}
