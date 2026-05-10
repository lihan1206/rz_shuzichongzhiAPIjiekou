package com.ruanzhu.rechargeapi.repository;

import com.ruanzhu.rechargeapi.domain.RechargeItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RechargeItemRepository extends JpaRepository<RechargeItem, Long> {
}
