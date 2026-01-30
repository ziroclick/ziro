<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import type { CountdownWidgetProps } from "@ziro/types";

    export let title: string = "Próximo Evento";
    export let targetDate: string = new Date().toISOString();
    export let backgroundColor: string = "bg-[var(--primary-cyan)]"; // Default to ADECRA cyan

    let timeRemaining = {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    };

    let interval: any;

    function updateTimer() {
        const target = new Date(targetDate).getTime();
        const now = new Date().getTime();
        const difference = target - now;

        if (difference > 0) {
            timeRemaining = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor(
                    (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
                ),
                minutes: Math.floor(
                    (difference % (1000 * 60 * 60)) / (1000 * 60),
                ),
                seconds: Math.floor((difference % (1000 * 60)) / 1000),
            };
        } else {
            timeRemaining = { days: 0, hours: 0, minutes: 0, seconds: 0 };
            clearInterval(interval);
        }
    }

    onMount(() => {
        updateTimer();
        interval = setInterval(updateTimer, 1000);
    });

    onDestroy(() => {
        clearInterval(interval);
    });
</script>

<section class="{backgroundColor} py-6 text-white">
    <div class="container mx-auto px-4">
        <div class="flex flex-col md:flex-row items-center justify-between">
            <!-- Title -->
            <div class="mb-4 md:mb-0">
                <h2 class="text-2xl font-bold">{title}</h2>
            </div>

            <!-- Countdown -->
            <div
                class="flex space-x-4 md:space-x-8 text-center bg-white/10 rounded-xl p-4 md:bg-transparent md:p-0"
            >
                <div>
                    <div class="text-3xl md:text-4xl font-bold">
                        {timeRemaining.days}
                    </div>
                    <div class="text-xs md:text-sm opacity-90">DÍAS</div>
                </div>
                <div>
                    <div class="text-3xl md:text-4xl font-bold">
                        {timeRemaining.hours}
                    </div>
                    <div class="text-xs md:text-sm opacity-90">HORAS</div>
                </div>
                <div>
                    <div class="text-3xl md:text-4xl font-bold">
                        {timeRemaining.minutes}
                    </div>
                    <div class="text-xs md:text-sm opacity-90">MINUTOS</div>
                </div>
                <div>
                    <div class="text-3xl md:text-4xl font-bold">
                        {timeRemaining.seconds}
                    </div>
                    <div class="text-xs md:text-sm opacity-90">SEGUNDOS</div>
                </div>
            </div>
        </div>
    </div>
</section>
