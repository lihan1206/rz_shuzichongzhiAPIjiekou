package com.ruanzhu.rechargeapi.repository;

import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.domain.RechargeOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RechargeOrderRepository extends JpaRepository<RechargeOrder, Long> {
    Optional<RechargeOrder> findByTradeNo(String tradeNo);

    List<RechargeOrder> findByUserOrderByCreatedAtDesc(AppUser user);

    List<RechargeOrder> findByUserAndTradeNoContainingOrderByCreatedAtDesc(AppUser user, String tradeNo);
}
