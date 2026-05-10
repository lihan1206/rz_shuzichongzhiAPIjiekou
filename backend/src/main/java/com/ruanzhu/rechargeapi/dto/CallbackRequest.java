package com.ruanzhu.rechargeapi.dto;

import jakarta.validation.constraints.NotBlank;

public record CallbackRequest(
        @NotBlank(message = "交易号不能为空")
        String tradeNo,
        @NotBlank(message = "回调状态不能为空")
        String status,
        String paymentMethod,
        String callbackPayload
) {
}
