package com.ruanzhu.rechargeapi.service;

import com.ruanzhu.rechargeapi.dto.RechargeItemResponse;
import com.ruanzhu.rechargeapi.repository.RechargeItemRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class RechargeItemService {

    private final RechargeItemRepository itemRepository;

    public RechargeItemService(RechargeItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    public List<RechargeItemResponse> listItems() {
        return itemRepository.findAll().stream()
                .sorted(Comparator.comparing(item -> item.getAmount()))
                .map(item -> new RechargeItemResponse(
                        item.getId(),
                        item.getAmount(),
                        item.getPrice(),
                        item.getDescription()
                ))
                .toList();
    }
}
