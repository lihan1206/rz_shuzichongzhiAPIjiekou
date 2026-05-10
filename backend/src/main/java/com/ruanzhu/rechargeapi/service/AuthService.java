package com.ruanzhu.rechargeapi.service;

import com.ruanzhu.rechargeapi.common.AppException;
import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.dto.AuthResponse;
import com.ruanzhu.rechargeapi.dto.LoginRequest;
import com.ruanzhu.rechargeapi.dto.RegisterRequest;
import com.ruanzhu.rechargeapi.repository.AppUserRepository;
import com.ruanzhu.rechargeapi.security.AuthUser;
import com.ruanzhu.rechargeapi.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AppUserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        userRepository.findByUsername(request.username()).ifPresent(user -> {
            throw new AppException("用户名已存在");
        });
        AppUser user = new AppUser();
        user.setUsername(request.username().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setBalance(java.math.BigDecimal.ZERO);
        user = userRepository.save(user);
        return buildResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        AppUser user = userRepository.findByUsername(request.username().trim())
                .orElseThrow(() -> new AppException("用户名或密码错误"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new AppException("用户名或密码错误");
        }
        return buildResponse(user);
    }

    private AuthResponse buildResponse(AppUser user) {
        String token = jwtService.createToken(new AuthUser(user.getId(), user.getUsername()));
        return new AuthResponse(token, user.getId(), user.getUsername(), user.getBalance(), user.getCreatedAt());
    }
}
