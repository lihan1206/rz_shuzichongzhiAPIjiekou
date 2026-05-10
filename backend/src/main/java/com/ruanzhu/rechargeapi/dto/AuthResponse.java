package com.ruanzhu.rechargeapi.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AuthResponse(
        String token,
        Long userId,
        String username,
        BigDecimal balance,
        LocalDateTime createdAt
) {
}
