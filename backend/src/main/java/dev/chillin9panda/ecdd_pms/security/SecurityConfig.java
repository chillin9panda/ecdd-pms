package dev.chillin9panda.ecdd_pms.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;

/**
 * SecurityConfig
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {
  private final LoginSuccessHandler successHandler;
  private final LoginFailureHandler failureHandler;
  private final CorsConfigurationSource corsConfigurationSource;

  public SecurityConfig(LoginSuccessHandler successHandler, LoginFailureHandler failureHandler,
      CorsConfigurationSource corsConfigurationSource) {
    this.successHandler = successHandler;
    this.failureHandler = failureHandler;
    this.corsConfigurationSource = corsConfigurationSource;
  }

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http.cors(cors -> cors.configurationSource(corsConfigurationSource))
        .csrf(csrf -> csrf.disable())
        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
        .authorizeHttpRequests(
            authz -> authz
                .requestMatchers("/api/login", "/api/session")
                .permitAll()
                .anyRequest()
                .authenticated())
        .exceptionHandling(exception -> exception
            .authenticationEntryPoint((request, response, authException) -> {
              response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized");
            }))
        .formLogin(
            form -> form.loginProcessingUrl("/api/login")
                .successHandler(successHandler)
                .failureHandler(failureHandler)
                .permitAll())
        .logout(
            logout -> logout
                .logoutUrl("/api/logout")
                .logoutSuccessHandler(
                    (request, response, authorization) -> {
                      response.setStatus(HttpServletResponse.SC_OK);
                      response.setContentType("application/json");
                      response.getWriter().write("{\"message\": \"Successful Logout!\"}");
                    })
                .deleteCookies("JSESSIONID")
                .invalidateHttpSession(true)
                .clearAuthentication(true));

    return http.build();
  }
}
