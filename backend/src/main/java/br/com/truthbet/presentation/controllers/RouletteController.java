package br.com.truthbet.presentation.controllers;

import br.com.truthbet.application.dto.RouletteSpinRequestDTO;
import br.com.truthbet.application.services.BetProcessingService;
import br.com.truthbet.domain.models.SpinResult;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/games/roulette")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Para simplificar o dev local com o frontend React
public class RouletteController {

    private final BetProcessingService betProcessingService;

    @PostMapping("/spin")
    public ResponseEntity<SpinResult> spin(@Valid @RequestBody RouletteSpinRequestDTO request) {
        SpinResult result = betProcessingService.processRouletteBet(
            request.userId(),
            request.betAmount(),
            request.selectedColor()
        );
        return ResponseEntity.ok(result);
    }
}
