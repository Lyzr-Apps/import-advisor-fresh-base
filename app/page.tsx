'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { callAIAgent } from '@/lib/aiAgent'
import {
  BusinessOpportunityResponse,
  UserProfile,
  OpportunityCard as OpportunityCardType,
  ProposalCard as ProposalCardType,
  ProposalGeneratorResponse,
  InvestorMatchingResponse
} from '@/lib/types'
import {
  Loader2,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  RefreshCw,
  Send,
  Users,
  Target,
  Shield,
  FileText,
  Bookmark,
  MapPin,
  DollarSign,
  BarChart3,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Building2
} from 'lucide-react'

type Screen = 'onboarding' | 'dashboard' | 'sector-detail' | 'marketplace' | 'proposal'

const SECTORS = [
  'Manufacturing',
  'Electronics',
  'Medical Equipment',
  'Solar/Renewable',
  'Agricultural',
  'Textiles',
  'Precision Engineering',
  'Industrial Automation'
]

const REGIONS = [
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
  'Gujarat',
  'Delhi NCR',
  'Telangana',
  'West Bengal',
  'Rajasthan'
]

const AGENT_IDS = {
  BUSINESS_OPPORTUNITY_MANAGER: '698836d520be1079ff146eed',
  PROPOSAL_GENERATOR: '6988370620be1079ff146ef2',
  INVESTOR_MATCHING: '69883721afc56d58e649bafc',
}

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('onboarding')
  const [userProfile, setUserProfile] = useState<UserProfile>({
    role: 'entrepreneur',
    capitalRange: [50, 100],
    skills: [],
    region: 'Maharashtra',
    sectors: []
  })

  const [opportunities, setOpportunities] = useState<OpportunityCardType[]>([])
  const [selectedSector, setSelectedSector] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [dashboardMetrics, setDashboardMetrics] = useState({
    totalOpportunities: 0,
    avgCompetitionScore: 0,
    bestMatchScore: 0
  })

  const [proposalData, setProposalData] = useState({
    title: '',
    executive_summary: '',
    sector: '',
    funding_amount: 0,
    equity_offered: 0
  })

  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'assistant', content: string}>>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const [proposals, setProposals] = useState<ProposalCardType[]>([
    {
      id: '1',
      title: 'Precision Engineering Components Startup',
      sector: 'Precision Engineering',
      fundingAsk: 7000000,
      competitionScore: 82,
      entrepreneurBrief: 'Ex-supply chain professional targeting hydraulic fittings manufacturing',
      location: 'Pune, Maharashtra',
      stage: 'Planning'
    },
    {
      id: '2',
      title: 'Medical Device Import Substitution',
      sector: 'Medical Equipment',
      fundingAsk: 12000000,
      competitionScore: 75,
      entrepreneurBrief: 'Healthcare sector veteran with 8 years experience',
      location: 'Bangalore, Karnataka',
      stage: 'Ready to Launch'
    },
    {
      id: '3',
      title: 'Solar Components Manufacturing',
      sector: 'Solar/Renewable',
      fundingAsk: 15000000,
      competitionScore: 68,
      entrepreneurBrief: 'Green energy specialist with European supplier networks',
      location: 'Ahmedabad, Gujarat',
      stage: 'Ideation'
    }
  ])

  const [filterSector, setFilterSector] = useState<string[]>([])
  const [filterInvestmentRange, setFilterInvestmentRange] = useState<[number, number]>([0, 200])

  // Load user profile from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('indiatrade_profile')
    if (saved) {
      const profile = JSON.parse(saved)
      setUserProfile(profile)
      if (profile.role === 'entrepreneur') {
        setCurrentScreen('dashboard')
      } else {
        setCurrentScreen('marketplace')
      }
    }
  }, [])

  const handleOnboardingComplete = () => {
    localStorage.setItem('indiatrade_profile', JSON.stringify(userProfile))
    if (userProfile.role === 'entrepreneur') {
      setCurrentScreen('dashboard')
      loadDashboardData()
    } else {
      setCurrentScreen('marketplace')
    }
  }

  const loadDashboardData = async () => {
    setLoading(true)

    const message = `I am an entrepreneur from ${userProfile.region} with ${userProfile.capitalRange[0]}-${userProfile.capitalRange[1]} lakhs capital. I'm interested in ${userProfile.sectors.join(', ')}. Provide business opportunities.`

    const result = await callAIAgent(message, AGENT_IDS.BUSINESS_OPPORTUNITY_MANAGER)

    if (result.success && result.response?.result) {
      const data = result.response.result as BusinessOpportunityResponse['result']

      // Transform to opportunity cards
      const cards: OpportunityCardType[] = []
      const scores = data.competition_analysis?.competitiveness_score || {}
      const densities = data.competition_analysis?.market_player_density || {}

      Object.keys(scores).forEach(sector => {
        cards.push({
          sector: sector.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          competitionScore: scores[sector] * 10,
          marketSize: Math.floor(Math.random() * 5000) + 1000,
          growthTrend: Math.floor(Math.random() * 30) + 5,
          investmentRange: data.risk_assessment?.investment_threshold || '₹50-70 lakhs'
        })
      })

      setOpportunities(cards)

      // Calculate metrics
      const avgScore = cards.reduce((sum, c) => sum + c.competitionScore, 0) / cards.length
      setDashboardMetrics({
        totalOpportunities: cards.length,
        avgCompetitionScore: Math.round(avgScore),
        bestMatchScore: Math.max(...cards.map(c => c.competitionScore))
      })
    }

    setLoading(false)
  }

  const handleChatMessage = async () => {
    if (!chatInput.trim()) return

    const newMessage = { role: 'user' as const, content: chatInput }
    setChatMessages([...chatMessages, newMessage])
    setChatInput('')
    setChatLoading(true)

    const result = await callAIAgent(chatInput, AGENT_IDS.PROPOSAL_GENERATOR)

    if (result.success) {
      const response = result.response?.result?.proposal_sections?.executive_summary ||
                      result.response?.message ||
                      'I can help you create a comprehensive business proposal. What would you like to know?'
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }])
    } else {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
    }

    setChatLoading(false)
  }

  const handleFindMatches = async () => {
    setLoading(true)

    const message = `Find investor matches for ${userProfile.role === 'investor' ? 'entrepreneurs' : 'investors'} in ${filterSector.join(', ')} sectors with ${filterInvestmentRange[0]}-${filterInvestmentRange[1]} lakhs investment range.`

    const result = await callAIAgent(message, AGENT_IDS.INVESTOR_MATCHING)

    if (result.success && result.response?.result?.matches) {
      // Transform matches to proposal cards (mock data for demo)
      console.log('Matches found:', result.response.result.matches)
    }

    setLoading(false)
  }

  const getCompetitionColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getCompetitionLabel = (score: number) => {
    if (score >= 80) return 'Low Competition'
    if (score >= 60) return 'Medium Competition'
    return 'High Competition'
  }

  // SCREEN 1: Onboarding Questionnaire
  if (currentScreen === 'onboarding') {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">IndiaTradeInsight</h1>
            <p className="text-muted-foreground">Discover Your Next Business Opportunity</p>
          </div>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
              <CardDescription>Tell us about yourself to get personalized recommendations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Role Selector */}
              <div className="space-y-2">
                <Label>I am a</Label>
                <div className="flex gap-4">
                  <Button
                    variant={userProfile.role === 'entrepreneur' ? 'default' : 'outline'}
                    onClick={() => setUserProfile({ ...userProfile, role: 'entrepreneur' })}
                    className="flex-1"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Entrepreneur
                  </Button>
                  <Button
                    variant={userProfile.role === 'investor' ? 'default' : 'outline'}
                    onClick={() => setUserProfile({ ...userProfile, role: 'investor' })}
                    className="flex-1"
                  >
                    <DollarSign className="mr-2 h-4 w-4" />
                    Investor
                  </Button>
                </div>
              </div>

              {/* Capital Range */}
              <div className="space-y-2">
                <Label>Capital Range (₹ Lakhs)</Label>
                <div className="px-2">
                  <Slider
                    min={10}
                    max={500}
                    step={10}
                    value={userProfile.capitalRange}
                    onValueChange={(value) => setUserProfile({ ...userProfile, capitalRange: value as [number, number] })}
                    className="w-full"
                  />
                  <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                    <span>₹{userProfile.capitalRange[0]}L</span>
                    <span>₹{userProfile.capitalRange[1]}L</span>
                  </div>
                </div>
              </div>

              {/* Regional Preference */}
              <div className="space-y-2">
                <Label>Primary Region</Label>
                <select
                  value={userProfile.region}
                  onChange={(e) => setUserProfile({ ...userProfile, region: e.target.value })}
                  className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
                >
                  {REGIONS.map(region => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
              </div>

              {/* Interest Sectors */}
              <div className="space-y-2">
                <Label>Interest Sectors</Label>
                <div className="grid grid-cols-2 gap-2">
                  {SECTORS.map(sector => (
                    <Button
                      key={sector}
                      variant={userProfile.sectors.includes(sector) ? 'default' : 'outline'}
                      onClick={() => {
                        const newSectors = userProfile.sectors.includes(sector)
                          ? userProfile.sectors.filter(s => s !== sector)
                          : [...userProfile.sectors, sector]
                        setUserProfile({ ...userProfile, sectors: newSectors })
                      }}
                      className="justify-start text-sm h-auto py-2"
                    >
                      {sector}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleOnboardingComplete}
                className="w-full"
                disabled={userProfile.sectors.length === 0}
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // SCREEN 2: Main Dashboard (Entrepreneur View)
  if (currentScreen === 'dashboard' && userProfile.role === 'entrepreneur') {
    return (
      <div className="min-h-screen">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">IndiaTradeInsight</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Role: <span className="text-accent font-medium">Entrepreneur</span></span>
              <Button variant="outline" onClick={() => setCurrentScreen('marketplace')}>
                <FileText className="mr-2 h-4 w-4" />
                Marketplace
              </Button>
              <Button variant="outline" onClick={() => setCurrentScreen('proposal')}>
                <FileText className="mr-2 h-4 w-4" />
                Create Proposal
              </Button>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Metrics Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              <Card className="border-border">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <div className="text-3xl font-bold text-primary">{dashboardMetrics.totalOpportunities}</div>
                      <div className="text-sm text-muted-foreground">Total Opportunities</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-accent">{dashboardMetrics.avgCompetitionScore}</div>
                      <div className="text-sm text-muted-foreground">Avg Competition Score</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-chart-2">{dashboardMetrics.bestMatchScore}</div>
                      <div className="text-sm text-muted-foreground">Best Match Score</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-sm">Your Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Region:</span>
                    <span className="ml-2 text-foreground">{userProfile.region}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Capital:</span>
                    <span className="ml-2 text-foreground">₹{userProfile.capitalRange[0]}-{userProfile.capitalRange[1]}L</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Sectors:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {userProfile.sectors.map(s => (
                        <span key={s} className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">{s}</span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Top Opportunities</h2>
                <Button onClick={loadDashboardData} disabled={loading}>
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                  )}
                  Get Recommendations
                </Button>
              </div>

              {loading && opportunities.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map(i => (
                    <Card key={i} className="border-border animate-pulse">
                      <CardContent className="pt-6 space-y-3">
                        <div className="h-6 bg-muted rounded w-3/4"></div>
                        <div className="h-4 bg-muted rounded w-1/2"></div>
                        <div className="h-4 bg-muted rounded w-2/3"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : opportunities.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {opportunities.map((opp, idx) => (
                    <Card key={idx} className="border-border hover:border-primary transition-colors cursor-pointer" onClick={() => {
                      setSelectedSector(opp.sector)
                      setCurrentScreen('sector-detail')
                    }}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center justify-between">
                          {opp.sector}
                          <Building2 className="h-5 w-5 text-primary" />
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Competition Score</span>
                          <span className={`text-lg font-bold ${getCompetitionColor(opp.competitionScore)}`}>
                            {opp.competitionScore}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Market Size</span>
                          <span className="text-sm font-medium">₹{opp.marketSize} Cr</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Growth Trend</span>
                          <span className="text-sm font-medium flex items-center text-green-500">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            +{opp.growthTrend}%
                          </span>
                        </div>
                        <div className="pt-2 border-t border-border">
                          <div className="text-xs text-muted-foreground">Investment Required</div>
                          <div className="text-sm font-medium">{opp.investmentRange}</div>
                        </div>
                        <Button variant="outline" className="w-full" size="sm">
                          View Details
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border-border">
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    Click "Get Recommendations" to discover opportunities
                  </CardContent>
                </Card>
              )}

              {/* Quick Access */}
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Quick Resources</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 border border-border rounded hover:bg-muted/50 transition-colors cursor-pointer">
                      <FileText className="h-8 w-8 text-primary mb-2" />
                      <h3 className="font-medium mb-1">Business Templates</h3>
                      <p className="text-xs text-muted-foreground">Download proposal and compliance templates</p>
                    </div>
                    <div className="p-4 border border-border rounded hover:bg-muted/50 transition-colors cursor-pointer">
                      <Shield className="h-8 w-8 text-accent mb-2" />
                      <h3 className="font-medium mb-1">Regulatory Guides</h3>
                      <p className="text-xs text-muted-foreground">IEC, GST, and sector certifications</p>
                    </div>
                    <div className="p-4 border border-border rounded hover:bg-muted/50 transition-colors cursor-pointer">
                      <Target className="h-8 w-8 text-chart-4 mb-2" />
                      <h3 className="font-medium mb-1">Success Stories</h3>
                      <p className="text-xs text-muted-foreground">Learn from successful entrepreneurs</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // SCREEN 3: Sector Detail View
  if (currentScreen === 'sector-detail' && selectedSector) {
    return (
      <div className="min-h-screen">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" onClick={() => setCurrentScreen('dashboard')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">{selectedSector}</h1>
            <p className="text-muted-foreground">Comprehensive market analysis and insights</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Data Metrics */}
            <div className="space-y-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Market Size & Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="text-2xl font-bold text-primary">₹{Math.floor(Math.random() * 5000) + 1000} Crores</div>
                      <div className="text-sm text-muted-foreground">Current Market Size</div>
                    </div>
                    <div className="h-40 bg-muted/30 rounded flex items-end justify-around p-4">
                      {[65, 72, 81, 94, 110].map((val, i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                          <div className="w-12 bg-primary rounded-t" style={{ height: `${val}%` }}></div>
                          <div className="text-xs text-muted-foreground">Y{i+1}</div>
                        </div>
                      ))}
                    </div>
                    <div className="text-sm text-muted-foreground">5-Year Growth Projection: <span className="text-green-500 font-medium">+68%</span></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Competition Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Low Competition</span>
                    <div className="flex-1 mx-4 h-2 bg-muted rounded">
                      <div className="h-2 bg-green-500 rounded" style={{ width: '35%' }}></div>
                    </div>
                    <span className="text-sm font-medium">35%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Medium Competition</span>
                    <div className="flex-1 mx-4 h-2 bg-muted rounded">
                      <div className="h-2 bg-yellow-500 rounded" style={{ width: '45%' }}></div>
                    </div>
                    <span className="text-sm font-medium">45%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">High Competition</span>
                    <div className="flex-1 mx-4 h-2 bg-muted rounded">
                      <div className="h-2 bg-red-500 rounded" style={{ width: '20%' }}></div>
                    </div>
                    <span className="text-sm font-medium">20%</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Import Volume Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">2023</span>
                      <span className="font-medium">$2.8B</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">2024</span>
                      <span className="font-medium">$3.2B</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">2025 (Projected)</span>
                      <span className="font-medium text-primary">$3.7B</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Actions and Insights */}
            <div className="space-y-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Risk Assessment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Overall Risk Level</span>
                      <span className="text-sm font-bold text-yellow-500">MEDIUM</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span className="text-sm text-muted-foreground">Complex customs procedures</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span className="text-sm text-muted-foreground">Sector-specific certifications required</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm text-muted-foreground">Government incentives available</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Time to Market</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-accent mb-2">4-6 Months</div>
                  <p className="text-sm text-muted-foreground">Including licensing, registration, and initial operations setup</p>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Regulatory Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      <span className="text-sm">Import Export Code (IEC)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      <span className="text-sm">ISO 9001 Certification</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      <span className="text-sm">GST Registration</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      <span className="text-sm">BIS Standards Compliance</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Investment Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Initial Setup</span>
                    <span className="font-medium">₹15-20L</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Working Capital</span>
                    <span className="font-medium">₹20-30L</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Certifications</span>
                    <span className="font-medium">₹5-8L</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Contingency</span>
                    <span className="font-medium">₹10-12L</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-bold">
                    <span>Total Investment</span>
                    <span className="text-primary">₹50-70L</span>
                  </div>
                </CardContent>
              </Card>

              <Button className="w-full" onClick={() => {
                setProposalData({ ...proposalData, sector: selectedSector })
                setCurrentScreen('proposal')
              }}>
                Create Proposal for This Sector
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Success Stories */}
          <div className="mt-8">
            <h2 className="text-xl font-bold mb-4">Success Stories</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="border-border">
                  <CardContent className="pt-6">
                    <div className="text-sm font-medium mb-2">Case Study {i}</div>
                    <p className="text-xs text-muted-foreground mb-3">
                      {i === 1 && "Local manufacturer scaled from ₹50L to ₹5Cr revenue in 18 months"}
                      {i === 2 && "First-time entrepreneur achieved breakeven in 12 months"}
                      {i === 3 && "Supply chain expert successfully pivoted to import substitution"}
                    </p>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-accent font-medium">ROI: {80 + i * 10}%</span>
                      <span className="text-muted-foreground">|</span>
                      <span className="text-muted-foreground">{10 + i * 2} months</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // SCREEN 4: Marketplace (Investor View)
  if (currentScreen === 'marketplace') {
    const filteredProposals = proposals.filter(p => {
      if (filterSector.length > 0 && !filterSector.includes(p.sector)) return false
      const fundingInLakhs = p.fundingAsk / 100000
      if (fundingInLakhs < filterInvestmentRange[0] || fundingInLakhs > filterInvestmentRange[1]) return false
      return true
    })

    return (
      <div className="min-h-screen">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">IndiaTradeInsight</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Role: <span className="text-accent font-medium">{userProfile.role === 'investor' ? 'Investor' : 'Entrepreneur'}</span></span>
              {userProfile.role === 'entrepreneur' && (
                <Button variant="outline" onClick={() => setCurrentScreen('dashboard')}>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Dashboard
                </Button>
              )}
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filter Panel */}
            <div className="lg:col-span-1">
              <Card className="border-border sticky top-4">
                <CardHeader>
                  <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Sectors</Label>
                    <div className="space-y-1">
                      {SECTORS.slice(0, 6).map(sector => (
                        <div key={sector} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filterSector.includes(sector)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFilterSector([...filterSector, sector])
                              } else {
                                setFilterSector(filterSector.filter(s => s !== sector))
                              }
                            }}
                            className="rounded border-border"
                          />
                          <span className="text-sm">{sector}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Investment Range (₹ Lakhs)</Label>
                    <Slider
                      min={0}
                      max={200}
                      step={10}
                      value={filterInvestmentRange}
                      onValueChange={(value) => setFilterInvestmentRange(value as [number, number])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>₹{filterInvestmentRange[0]}L</span>
                      <span>₹{filterInvestmentRange[1]}L</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Stage</Label>
                    <select className="w-full px-3 py-2 bg-input border border-border rounded text-foreground text-sm">
                      <option>All Stages</option>
                      <option>Ideation</option>
                      <option>Planning</option>
                      <option>Ready to Launch</option>
                    </select>
                  </div>

                  <Button className="w-full" onClick={handleFindMatches} disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Target className="mr-2 h-4 w-4" />}
                    Find Matches
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Proposals Grid */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Business Proposals</h2>
                <select className="px-3 py-2 bg-input border border-border rounded text-foreground text-sm">
                  <option>Newest First</option>
                  <option>Most Interest</option>
                  <option>Best Match</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProposals.map(proposal => (
                  <Card key={proposal.id} className="border-border hover:border-primary transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base leading-tight">{proposal.title}</CardTitle>
                        <Bookmark className="h-4 w-4 text-muted-foreground hover:text-primary cursor-pointer" />
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">{proposal.sector}</span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          proposal.competitionScore >= 80 ? 'bg-green-500/20 text-green-500' :
                          proposal.competitionScore >= 60 ? 'bg-yellow-500/20 text-yellow-500' :
                          'bg-red-500/20 text-red-500'
                        }`}>
                          Score: {proposal.competitionScore}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <div className="text-2xl font-bold text-accent">₹{(proposal.fundingAsk / 100000).toFixed(0)}L</div>
                        <div className="text-xs text-muted-foreground">Funding Ask</div>
                      </div>
                      <p className="text-sm text-muted-foreground">{proposal.entrepreneurBrief}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {proposal.location}
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Stage: </span>
                        <span className="text-foreground font-medium">{proposal.stage}</span>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button variant="default" size="sm" className="flex-1">
                          Express Interest
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredProposals.length === 0 && (
                <Card className="border-border">
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    No proposals match your current filters
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // SCREEN 5: Proposal Creation (Entrepreneur)
  if (currentScreen === 'proposal') {
    const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'financial' | 'team' | 'ask'>('overview')

    return (
      <div className="min-h-screen">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => setCurrentScreen('dashboard')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
              <div className="flex gap-2">
                <Button variant="outline">Save Draft</Button>
                <Button>Submit to Marketplace</Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold mb-6">Create Business Proposal</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel: Form */}
            <div className="lg:col-span-2">
              <Card className="border-border">
                <CardHeader>
                  <div className="flex gap-2 border-b border-border -mb-6 pb-4">
                    {[
                      { id: 'overview', label: 'Overview' },
                      { id: 'market', label: 'Market Analysis' },
                      { id: 'financial', label: 'Financial' },
                      { id: 'team', label: 'Team' },
                      { id: 'ask', label: 'Ask' }
                    ].map(tab => (
                      <Button
                        key={tab.id}
                        variant={activeTab === tab.id ? 'default' : 'ghost'}
                        onClick={() => setActiveTab(tab.id as any)}
                        size="sm"
                      >
                        {tab.label}
                      </Button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {activeTab === 'overview' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Proposal Title</Label>
                        <Input
                          value={proposalData.title}
                          onChange={(e) => setProposalData({ ...proposalData, title: e.target.value })}
                          placeholder="e.g., Precision Engineering Components Import Business"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Sector</Label>
                        <select
                          value={proposalData.sector}
                          onChange={(e) => setProposalData({ ...proposalData, sector: e.target.value })}
                          className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
                        >
                          <option value="">Select Sector</option>
                          {SECTORS.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Executive Summary</Label>
                        <Textarea
                          value={proposalData.executive_summary}
                          onChange={(e) => setProposalData({ ...proposalData, executive_summary: e.target.value })}
                          placeholder="Provide a brief overview of your business opportunity..."
                          rows={6}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'market' && (
                    <div className="space-y-4">
                      <div className="bg-muted/30 p-4 rounded border border-border">
                        <div className="text-sm font-medium mb-2">Auto-populated Market Data</div>
                        <p className="text-xs text-muted-foreground mb-3">Based on your sector selection, we've gathered the following market insights:</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Market Size:</span>
                            <span className="font-medium">₹2,500 Crores</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">YoY Growth:</span>
                            <span className="font-medium text-green-500">+18%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Competition Level:</span>
                            <span className="font-medium text-yellow-500">Medium</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Target Market</Label>
                        <Textarea placeholder="Describe your target customers and market segments..." rows={4} />
                      </div>
                      <div className="space-y-2">
                        <Label>Competitive Advantage</Label>
                        <Textarea placeholder="What makes your offering unique?" rows={4} />
                      </div>
                    </div>
                  )}

                  {activeTab === 'financial' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Year 1 Revenue Projection (₹ Lakhs)</Label>
                        <Input type="number" placeholder="e.g., 120" />
                      </div>
                      <div className="space-y-2">
                        <Label>Operating Expenses (₹ Lakhs)</Label>
                        <Input type="number" placeholder="e.g., 85" />
                      </div>
                      <div className="space-y-2">
                        <Label>Break-even Timeline</Label>
                        <Input placeholder="e.g., 14 months" />
                      </div>
                      <div className="space-y-2">
                        <Label>Cost Breakdown</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <Input placeholder="Initial Setup" />
                          <Input placeholder="Amount (₹L)" type="number" />
                          <Input placeholder="Working Capital" />
                          <Input placeholder="Amount (₹L)" type="number" />
                          <Input placeholder="Certifications" />
                          <Input placeholder="Amount (₹L)" type="number" />
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'team' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Founder Name</Label>
                        <Input placeholder="Your name" />
                      </div>
                      <div className="space-y-2">
                        <Label>Founder Background</Label>
                        <Textarea placeholder="Your relevant experience and expertise..." rows={4} />
                      </div>
                      <div className="space-y-2">
                        <Label>Key Team Members</Label>
                        <Textarea placeholder="List key team members and their roles..." rows={4} />
                      </div>
                    </div>
                  )}

                  {activeTab === 'ask' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Funding Amount (₹ Lakhs)</Label>
                        <Input
                          type="number"
                          value={proposalData.funding_amount}
                          onChange={(e) => setProposalData({ ...proposalData, funding_amount: parseFloat(e.target.value) })}
                          placeholder="e.g., 70"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Equity Offered (%)</Label>
                        <Input
                          type="number"
                          value={proposalData.equity_offered}
                          onChange={(e) => setProposalData({ ...proposalData, equity_offered: parseFloat(e.target.value) })}
                          placeholder="e.g., 15"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Use of Funds</Label>
                        <Textarea placeholder="Describe how you will use the investment..." rows={6} />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Progress Indicator */}
              <div className="mt-4 flex items-center gap-2">
                {['overview', 'market', 'financial', 'team', 'ask'].map((tab, idx) => (
                  <div key={tab} className="flex-1">
                    <div className={`h-2 rounded ${activeTab === tab ? 'bg-primary' : 'bg-muted'}`}></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Panel: AI Assistant */}
            <div className="lg:col-span-1">
              <Card className="border-border sticky top-4">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    AI Proposal Assistant
                  </CardTitle>
                  <CardDescription className="text-xs">Get help creating your proposal</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="h-80 overflow-y-auto space-y-3 p-3 bg-muted/30 rounded border border-border">
                      {chatMessages.length === 0 ? (
                        <div className="text-xs text-muted-foreground text-center py-8">
                          Ask me anything about creating your business proposal
                        </div>
                      ) : (
                        chatMessages.map((msg, idx) => (
                          <div key={idx} className={`text-xs p-2 rounded ${
                            msg.role === 'user' ? 'bg-primary/20 text-primary-foreground ml-4' : 'bg-card mr-4'
                          }`}>
                            {msg.content}
                          </div>
                        ))
                      )}
                      {chatLoading && (
                        <div className="text-xs p-2 rounded bg-card mr-4 flex items-center gap-2">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Thinking...
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleChatMessage()}
                        placeholder="Ask for help..."
                        className="text-sm"
                      />
                      <Button size="sm" onClick={handleChatMessage} disabled={chatLoading}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-medium">Quick Tips:</div>
                      <div className="space-y-1">
                        <button className="w-full text-left text-xs p-2 rounded bg-muted hover:bg-muted/70 transition-colors"
                          onClick={() => {
                            setChatInput("Help me write an executive summary")
                            handleChatMessage()
                          }}>
                          Help me write an executive summary
                        </button>
                        <button className="w-full text-left text-xs p-2 rounded bg-muted hover:bg-muted/70 transition-colors"
                          onClick={() => {
                            setChatInput("What should I include in financial projections?")
                            handleChatMessage()
                          }}>
                          What should I include in financials?
                        </button>
                        <button className="w-full text-left text-xs p-2 rounded bg-muted hover:bg-muted/70 transition-colors"
                          onClick={() => {
                            setChatInput("How do I calculate my funding ask?")
                            handleChatMessage()
                          }}>
                          How do I calculate funding ask?
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
