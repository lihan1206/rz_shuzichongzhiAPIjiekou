package com.ruanzhu.rechargeapi.service;

import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.domain.RechargeItem;
import com.ruanzhu.rechargeapi.repository.AppUserRepository;
import com.ruanzhu.rechargeapi.repository.RechargeItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class SeedService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedService.class);

    private final AppUserRepository userRepository;
    private final RechargeItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;

    public SeedService(AppUserRepository userRepository, RechargeItemRepository itemRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();
        seedItems();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            AppUser admin = new AppUser();
            admin.setUsername("admin");
            admin.setPasswordHash(passwordEncoder.encode("123456"));
            admin.setBalance(new BigDecimal("1000.00"));
            userRepository.save(admin);

            AppUser user = new AppUser();
            user.setUsername("user");
            user.setPasswordHash(passwordEncoder.encode("123456"));
            user.setBalance(new BigDecimal("128.00"));
            userRepository.save(user);

            log.info("已初始化示例用户：admin / 123456，user / 123456");
        }
    }

    private void seedItems() {
        if (itemRepository.count() == 0) {
            List<RechargeItem> items = List.of(
                    buildItem("10.00", "9.80", "充值 10 元，到账 10 元"),
                    buildItem("30.00", "28.50", "充值 30 元，到账 30 元"),
                    buildItem("50.00", "47.00", "充值 50 元，到账 50 元"),
                    buildItem("100.00", "93.00", "充值 100 元，到账 100 元")
            );
            itemRepository.saveAll(items);
            log.info("已初始化充值项目数据");
        }
    }

    private RechargeItem buildItem(String amount, String price, String description) {
        RechargeItem item = new RechargeItem();
        item.setAmount(new BigDecimal(amount));
        item.setPrice(new BigDecimal(price));
        item.setDescription(description);
        return item;
    }
}
