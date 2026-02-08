// TypeScript interfaces from real agent response schemas

export interface BusinessOpportunityResponse {
  status: string;
  result: {
    market_insights: {
      trending_import_sectors: string[];
      sectoral_trends: string;
      maharashtra_advantages: string;
    };
    competition_analysis: {
      recommended_sectors: string[];
      competitiveness_score: Record<string, number>;
      market_player_density: Record<string, string>;
    };
    risk_assessment: {
      entry_barriers: string[];
      regulatory_requirements: string[];
      mitigation: string[];
      investment_threshold: string;
      risk_level: string;
    };
    recommendations: string[];
    top_opportunities: string[];
    action_plan: string[];
  };
  metadata: {
    agent_name: string;
    timestamp: string;
    sub_agents_consulted: string[];
  };
}

export interface CompetitionAnalysisResponse {
  status: string;
  result: {
    sector_analysis: {
      sector_name: string;
      total_import_value_usd: number;
      year_over_year_growth: string;
      number_of_active_importers: number;
      top_source_countries: string[];
      market_share_distribution: {
        top_5_players: string;
        top_20_players: string;
        remaining_players: string;
      };
    };
    competitiveness_score: number;
    player_density: string;
    comparative_advantage: {
      india_domestic_production_capacity: string;
      import_dependency_ratio: number;
      price_competitiveness: string;
      quality_differential: string;
      technology_gap: string;
      comparative_advantage_index: number;
    };
    entry_barriers: Array<{
      barrier_type: string;
      severity: string;
      description: string;
    }>;
    recommendations: string[];
  };
  metadata: {
    agent_name: string;
    timestamp: string;
  };
}

export interface RiskAssessmentResponse {
  status: string;
  result: {
    entry_barriers: string[];
    regulatory_requirements: string[];
    investment_threshold: string;
    time_to_market: string;
    risk_level: string;
    mitigation_strategies: string[];
  };
  metadata: {
    agent_name: string;
    timestamp: string;
  };
}

export interface ProposalGeneratorResponse {
  status: string;
  result: {
    proposal_sections: {
      executive_summary: string;
      market_analysis: {
        industry_overview: string;
        target_market: string;
        competitive_landscape: string;
        key_trends: string[];
      };
      financial_projections: {
        startup_costs: Record<string, number>;
        year_1_revenue_projection: number;
        year_1_operating_expenses: number;
        break_even_analysis: string;
      };
      regulatory_compliance: string[];
      implementation_plan: string[];
      risk_mitigation: string[];
    };
    document_format: string;
    next_steps: string[];
  };
  metadata: {
    agent_name: string;
    timestamp: string;
  };
}

export interface InvestorMatchingResponse {
  status: string;
  result: {
    matches: Array<{
      investor_id: string;
      entrepreneur_id: string;
      compatibility_score: number;
      match_factors: string[];
      recommendation_rationale: string;
    }>;
    top_matches: Array<{
      match_id: string;
      score: number;
      priority: string;
      reason: string;
    }>;
    notifications: Array<{
      recipient: string;
      message: string;
      action_required: string;
    }>;
    next_steps: string[];
  };
  metadata: {
    agent_name: string;
    timestamp: string;
    total_matches_found: number;
  };
}

export interface UserProfile {
  role: 'entrepreneur' | 'investor';
  capitalRange: [number, number];
  skills: string[];
  region: string;
  sectors: string[];
}

export interface OpportunityCard {
  sector: string;
  competitionScore: number;
  marketSize: number;
  growthTrend: number;
  investmentRange: string;
}

export interface ProposalCard {
  id: string;
  title: string;
  sector: string;
  fundingAsk: number;
  competitionScore: number;
  entrepreneurBrief: string;
  location: string;
  stage: string;
}
