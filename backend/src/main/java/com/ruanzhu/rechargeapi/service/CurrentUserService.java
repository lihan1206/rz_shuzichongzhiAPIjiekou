package com.ruanzhu.rechargeapi.service;

import com.ruanzhu.rechargeapi.common.AppException;
import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.repository.AppUserRepository;
import com.ruanzhu.rechargeapi.security.AuthUser;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final AppUserRepository userRepository;

    public CurrentUserService(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AppUser requireCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AuthUser authUser)) {
            throw new AppException("请先登录");
        }
        return userRepository.findById(authUser.userId()).orElseThrow(() -> new AppException("用户不存在"));
    }
}
