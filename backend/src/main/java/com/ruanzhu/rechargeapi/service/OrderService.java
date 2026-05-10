package com.ruanzhu.rechargeapi.service;

import com.ruanzhu.rechargeapi.common.AppException;
import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.domain.OrderStatus;
import com.ruanzhu.rechargeapi.domain.RechargeItem;
import com.ruanzhu.rechargeapi.domain.RechargeOrder;
import com.ruanzhu.rechargeapi.dto.CreateOrderRequest;
import com.ruanzhu.rechargeapi.dto.OrderResponse;
import com.ruanzhu.rechargeapi.repository.RechargeItemRepository;
import com.ruanzhu.rechargeapi.repository.RechargeOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final RechargeItemRepository itemRepository;
    private final RechargeOrderRepository orderRepository;

    public OrderService(RechargeItemRepository itemRepository, RechargeOrderRepository orderRepository) {
        this.itemRepository = itemRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public OrderResponse createOrder(AppUser user, CreateOrderRequest request) {
        RechargeItem item = itemRepository.findById(request.itemId())
                .orElseThrow(() -> new AppException("充值项目不存在"));
        RechargeOrder order = new RechargeOrder();
        order.setUser(user);
        order.setItem(item);
        order.setAmount(item.getAmount());
        order.setPrice(item.getPrice());
        order.setPaymentMethod(normalizePaymentMethod(request.paymentMethod()));
        order.setStatus(OrderStatus.PENDING);
        order.setTradeNo(generateTradeNo());
        order.setOrderNo(generateOrderNo());
        order = orderRepository.save(order);
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listOrders(AppUser user, String tradeNo) {
        List<RechargeOrder> orders = (tradeNo == null || tradeNo.isBlank())
                ? orderRepository.findByUserOrderByCreatedAtDesc(user)
                : orderRepository.findByUserAndTradeNoContainingOrderByCreatedAtDesc(user, tradeNo.trim());
        return orders.stream().map(this::toResponse).toList();
    }

    @Transactional
    public void deleteOrder(AppUser user, Long orderId) {
        RechargeOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new AppException("订单不存在"));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new AppException("无权操作该订单");
        }
        if (order.getStatus() == OrderStatus.SUCCESS) {
            throw new AppException("已成功的订单不允许删除");
        }
        orderRepository.delete(order);
    }

    private String normalizePaymentMethod(String paymentMethod) {
        if (paymentMethod == null || paymentMethod.isBlank()) {
            return "微信支付";
        }
        return paymentMethod.trim();
    }

    private String generateTradeNo() {
        return "TN" + LocalDateTime.now().toString().replaceAll("[-:.T]", "") + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private String generateOrderNo() {
        return "RO" + UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase();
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
