package com.ruanzhu.rechargeapi.controller;

import com.ruanzhu.rechargeapi.common.ApiResponse;
import com.ruanzhu.rechargeapi.domain.AppUser;
import com.ruanzhu.rechargeapi.dto.BalanceResponse;
import com.ruanzhu.rechargeapi.dto.UserProfileResponse;
import com.ruanzhu.rechargeapi.service.CallbackService;
import com.ruanzhu.rechargeapi.service.CurrentUserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class UserController {

    private final CurrentUserService currentUserService;
    private final CallbackService callbackService;

    public UserController(CurrentUserService currentUserService, CallbackService callbackService) {
        this.currentUserService = currentUserService;
        this.callbackService = callbackService;
    }

    @GetMapping("/balance")
    public ApiResponse<BalanceResponse> balance() {
        AppUser user = currentUserService.requireCurrentUser();
        return ApiResponse.success(callbackService.getBalance(user));
    }

    @GetMapping("/me")
    public ApiResponse<UserProfileResponse> me() {
        AppUser user = currentUserService.requireCurrentUser();
        return ApiResponse.success(new UserProfileResponse(user.getId(), user.getUsername(), user.getBalance(), user.getCreatedAt()));
    }
}
