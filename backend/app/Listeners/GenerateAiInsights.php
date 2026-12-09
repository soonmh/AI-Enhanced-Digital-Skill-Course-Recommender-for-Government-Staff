<?php

namespace App\Listeners;

use App\Events\AssessmentEndorsed;
use App\Jobs\PrewarmAiInsights;

class GenerateAiInsights
{
    // AI insights only use HOD-endorsed results, so there's nothing to prepare before endorsement
    public function handle(AssessmentEndorsed $event): void
    {
        $locale = $event->response->user->locale ?? 'en';

        // Dispatch to the queue so the request returns immediately.
        // The job prewarms every personal insight cache (learning path,
        // peer comparison, readiness, action plan) so the user's first
        // visit to /ai-insights returns instantly.
        PrewarmAiInsights::dispatch($event->response, $locale);
    }
}
