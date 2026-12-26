package io.skyburst.events.watch;

import io.skyburst.contract.Messenger;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Objects;
import java.util.stream.Stream;

record WatchRequest(
        @NotBlank @Size(max = 80) String name,
        @Size(max = 80) String mission,
        Messenger messenger,
        @DecimalMin("0") @DecimalMax("360") Double ra,
        @DecimalMin("-90") @DecimalMax("90") Double dec,
        @DecimalMin("0.1") @DecimalMax("180") Double radius) {

    @AssertTrue(message = "ra, dec and radius must be given together")
    boolean isRegionComplete() {
        long given = Stream.of(ra, dec, radius).filter(Objects::nonNull).count();
        return given == 0 || given == 3;
    }
}
