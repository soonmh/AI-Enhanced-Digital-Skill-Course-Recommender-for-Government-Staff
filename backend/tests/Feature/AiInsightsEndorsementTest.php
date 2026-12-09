<?php

namespace Tests\Feature;

use App\Events\AssessmentSubmitted;
use App\Jobs\PrewarmAiInsights;
use App\Models\Assessment;
use App\Models\AssessmentResponse;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Redis;
use Tests\TestCase;

class AiInsightsEndorsementTest extends TestCase
{
    use RefreshDatabase;

    private User $hod;
    private User $staff;
    private AssessmentResponse $pending;

    protected function setUp(): void
    {
        parent::setUp();
        Http::fake();  // Gemini answers empty, so every AI feature uses its rule-based fallback
        Redis::shouldReceive('publish')->andReturn(0);

        $this->hod = User::factory()->createOne();
        $this->staff = User::factory()->createOne(['hod_id' => $this->hod->id, 'working_field' => 'Finance']);
        $this->pending = $this->staff->assessmentResponses()->create([
            'assessment_id' => Assessment::create(['title' => 'DSRA', 'description' => 'Test'])->id,
            'c1_score' => 30, 'c2_score' => 45, 'c3_score' => 30, 'c4_score' => 30, 'c5_score' => 20,
            'c6_score' => 25, 'c7_score' => 22, 'c8_score' => 8, 'c9_score' => 15, 'c10_score' => 30,
            'dsri' => 52, 'submitted_at' => now(),
        ]);
    }

    private function endpoints(): array
    {
        // endpoint => the flag that says whether it used an assessment
        return [
            '/api/ai/insights' => 'has_assessment',
            '/api/ai/learning-path' => 'has_assessment',
            '/api/ai/peer-comparison' => 'has_assessment',
            '/api/ai/action-plan' => 'has_assessment',
            '/api/ai/readiness' => 'has_previous',
        ];
    }

    public function test_ai_insights_wait_for_hod_endorsement(): void
    {
        foreach ($this->endpoints() as $url => $flag) {
            $this->actingAs($this->staff)->getJson($url)->assertOk()->assertJsonPath($flag, false);
        }
        $this->actingAs($this->staff)->getJson('/api/ai/insights')->assertJsonPath('pending_endorsement', true);

        $this->actingAs($this->hod)->postJson("/api/endorsements/{$this->pending->id}/endorse")->assertOk();

        // fresh(): a real request loads the user anew instead of reusing relations loaded above
        foreach ($this->endpoints() as $url => $flag) {
            $this->actingAs($this->staff->fresh())->getJson($url)->assertOk()->assertJsonPath($flag, true);
        }
        $this->actingAs($this->staff->fresh())->getJson('/api/ai/insights')->assertJsonPath('pending_endorsement', false);
    }

    public function test_ai_insights_are_pregenerated_on_endorsement_not_on_submission(): void
    {
        Queue::fake();

        AssessmentSubmitted::dispatch($this->pending);
        Queue::assertNotPushed(PrewarmAiInsights::class);

        $this->actingAs($this->hod)->postJson("/api/endorsements/{$this->pending->id}/endorse")->assertOk();
        Queue::assertPushed(PrewarmAiInsights::class, 1);
    }
}
