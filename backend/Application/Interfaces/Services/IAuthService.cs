using Application.DTOs.Auth;
using Microsoft.AspNetCore.Identity;

namespace Application.Interfaces.Services;

public interface IAuthService
{
    Task<IdentityResult> RegisterAsync(RegisterDto registerDto);

    Task<TokenDto?> LoginAsync(LoginDto loginDto);
}