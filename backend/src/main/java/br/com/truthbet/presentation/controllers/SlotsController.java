package br.com.truthbet.presentation.controllers;

import br.com.truthbet.application.dto.SlotSpinRequestDTO;
import br.com.truthbet.application.services.BetProcessingService;
import br.com.truthbet.domain.models.SpinResult;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/games/slots")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SlotsController {

    private final BetProcessingService betProcessingService;

    @PostMapping("/spin")
    public ResponseEntity<SpinResult> spin(@Valid @RequestBody SlotSpinRequestDTO request) {
        SpinResult result = betProcessingService.processSlotBet(
            request.userId(),
            request.betAmount()
        );
        return ResponseEntity.ok(result);
    }
}
