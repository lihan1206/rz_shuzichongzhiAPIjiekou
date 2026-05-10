package com.ruanzhu.rechargeapi.dto;

import java.math.BigDecimal;

public record RechargeItemResponse(
        Long id,
        BigDecimal amount,
        BigDecimal price,
        String description
) {
}
