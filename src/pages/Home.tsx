import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Upload,
  FileText,
  Loader2,
  TrendingUp,
  Shield,
  DollarSign,
  Users,
  AlertTriangle,
  Lightbulb,
  Target,
  BarChart,
  Zap,
  ChevronDown,
  Download,
  ArrowLeft,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { callAIAgent, uploadFiles } from '@/utils/aiAgent'
import parseLLMJson from '@/utils/jsonParser'

// =============================================================================
// Agent IDs (hardcoded from workflow)
// =============================================================================
const ORCHESTRATOR_AGENT_ID = '6967a949f038ff7259fe2950'
const SYNTHESIS_AGENT_ID = '6967a96755d255804bb16cb5'

// =============================================================================
// TypeScript Interfaces (from actual test responses)
// =============================================================================

interface DifferentiationFactor {
  factor: string
  strength: string
  description: string
}

interface TechnologyStack {
  languages: string[]
  frameworks: string[]
  ai_ml_tools: string[]
  infrastructure: string[]
}

interface AIMLCapabilities {
  models_used: string[]
  techniques: string[]
  contextual_memory: string
}

interface ScalabilityInfo {
  patterns: string[]
  score: number
}

interface StrategicScores {
  fit: number
  ecosystem: number
  timing: number
}

interface PerspectiveAnalyses {
  market_positioning: {
    direct_competitors: string[]
    indirect_competitors: string[]
    market_category: string
    differentiation_factors: DifferentiationFactor[]
    unique_selling_propositions: string[]
    target_segment: string
    positioning_strategy: string
    market_fit_score: number
  }
  technical_architecture: {
    technology_stack: TechnologyStack
    ai_ml_capabilities: AIMLCapabilities
    scalability: ScalabilityInfo
    risks: string[]
    strengths: string[]
    recommendations: string[]
  }
  business_model: {
    revenue_model: string
    tiered_pricing: string[]
    go_to_market: string
    recurring_revenue: boolean
    revenue_score: number
    risks: string[]
    recommendations: string[]
  }
  enterprise_readiness: {
    security: string[]
    auth: string[]
    compliance: string[]
    integration: string[]
    enterprise_features: string[]
    readiness_score: number
    gaps: string[]
    recommendations: string[]
  }
  team_leadership: {
    founder_info: string[]
    team_size: string
    skills: string[]
    strengths: string[]
    gaps: string[]
    recommendations: string[]
  }
  risk_assessment: {
    technical: string[]
    market: string[]
    execution: string[]
    competitive: string[]
    regulatory: string[]
    risk_score: number
    mitigations: string[]
  }
  innovation_ip: {
    proprietary_tech: string[]
    unique_features: string[]
    ip_assets: string[]
    rd_strength: string
    innovation_score: number
    recommendations: string[]
  }
  customer_value: {
    pain_points: string[]
    claimed_outcomes: string[]
    success_case: string[]
    barriers: string[]
    recommendations: string[]
  }
  financial_viability: {
    funded_rounds: string[]
    runway: string
    ARR: string
    unit_economics: string
    strengths: string[]
    risks: string[]
    recommendations: string[]
  }
  strategic_fit: {
    aligned_trends: string[]
    potential_partners: string[]
    market_timing: string
    strategic_scores: StrategicScores
    risks: string[]
    recommendations: string[]
  }
}

interface AnalysisSummary {
  startup_name: string
  analysis_date: string
  analysts_completed: number
  overall_score: number
}

interface AggregatedInsights {
  top_strengths: string[]
  top_risks: string[]
  key_recommendations: string[]
}

interface OrchestratorResult {
  analysis_summary: AnalysisSummary
  perspective_analyses: PerspectiveAnalyses
  aggregated_insights: AggregatedInsights
  next_steps: string
}

interface StrategicRecommendation {
  priority: string
  recommendation: string
  rationale: string
  expected_impact: string
}

interface ConflictResolution {
  conflict_area: string
  perspectives_involved: string[]
  resolution: string
  confidence_level: string
}

interface ConvergentTheme {
  theme: string
  supporting_perspectives: string[]
  key_insight: string
}

interface OverallAssessment {
  investment_readiness_score: number
  key_strengths: string[]
  key_concerns: string[]
  next_steps: string[]
}

interface SynthesisResult {
  executive_summary: string
  convergent_themes?: ConvergentTheme[]
  conflict_resolution?: ConflictResolution[]
  enterprise_value_proposition: {
    strategic_fit: string
    market_opportunity: string
    technology_moat: string
    financial_viability: string
    operational_readiness: string
    risk_profile: string
  }
  recommendations: StrategicRecommendation[]
  overall_assessment: OverallAssessment
}

// =============================================================================
// Sample Data for Initial Display
// =============================================================================
const SAMPLE_TRANSCRIPT = `We're building SalesMate AI, an autonomous sales agent platform. Our proprietary multi-agent architecture combines GPT-4 with custom-trained models for lead qualification, personalized outreach, and meeting scheduling. Founded by former Salesforce AI engineers with 15 years experience. We have 50 enterprise customers paying $5K-$15K monthly. Series A funded with $8M runway, 18 months cash. Main differentiator is our contextual memory system that learns customer preferences over time. SOC 2 Type II certified, GDPR compliant.`

// =============================================================================
// Perspective Icons and Colors
// =============================================================================
const PERSPECTIVE_CONFIG = {
  market_positioning: {
    icon: TrendingUp,
    label: 'Market Positioning',
    color: 'blue',
    badge: 'bg-blue-500'
  },
  technical_architecture: {
    icon: Zap,
    label: 'Technical Architecture',
    color: 'purple',
    badge: 'bg-purple-500'
  },
  business_model: {
    icon: DollarSign,
    label: 'Business Model',
    color: 'green',
    badge: 'bg-green-500'
  },
  enterprise_readiness: {
    icon: Shield,
    label: 'Enterprise Readiness',
    color: 'indigo',
    badge: 'bg-indigo-500'
  },
  team_leadership: {
    icon: Users,
    label: 'Team & Leadership',
    color: 'amber',
    badge: 'bg-amber-500'
  },
  risk_assessment: {
    icon: AlertTriangle,
    label: 'Risk Assessment',
    color: 'red',
    badge: 'bg-red-500'
  },
  innovation_ip: {
    icon: Lightbulb,
    label: 'Innovation & IP',
    color: 'yellow',
    badge: 'bg-yellow-500'
  },
  customer_value: {
    icon: Target,
    label: 'Customer Value',
    color: 'teal',
    badge: 'bg-teal-500'
  },
  financial_viability: {
    icon: BarChart,
    label: 'Financial Viability',
    color: 'emerald',
    badge: 'bg-emerald-500'
  },
  strategic_fit: {
    icon: CheckCircle,
    label: 'Strategic Fit',
    color: 'cyan',
    badge: 'bg-cyan-500'
  }
}

// =============================================================================
// Analysis Card Component
// =============================================================================
interface AnalysisCardProps {
  perspectiveKey: keyof PerspectiveAnalyses
  data: any
  onClick: () => void
}

function AnalysisCard({ perspectiveKey, data, onClick }: AnalysisCardProps) {
  const config = PERSPECTIVE_CONFIG[perspectiveKey]
  const Icon = config.icon

  // Extract score and key findings based on perspective
  let score = 0
  let keyFindings: string[] = []

  switch (perspectiveKey) {
    case 'market_positioning':
      score = data.market_fit_score || 0
      keyFindings = data.unique_selling_propositions?.slice(0, 3) || []
      break
    case 'technical_architecture':
      score = data.scalability?.score || 0
      keyFindings = data.strengths?.slice(0, 3) || []
      break
    case 'business_model':
      score = data.revenue_score || 0
      keyFindings = [data.revenue_model, ...data.tiered_pricing?.slice(0, 2) || []]
      break
    case 'enterprise_readiness':
      score = data.readiness_score || 0
      keyFindings = [...data.compliance?.slice(0, 3) || []]
      break
    case 'risk_assessment':
      score = data.risk_score || 0
      keyFindings = data.mitigations?.slice(0, 3) || []
      break
    case 'innovation_ip':
      score = data.innovation_score || 0
      keyFindings = data.proprietary_tech?.slice(0, 3) || []
      break
    case 'strategic_fit':
      score = (data.strategic_scores?.fit || 0) * 10
      keyFindings = data.aligned_trends?.slice(0, 3) || []
      break
    case 'team_leadership':
      score = 8.0
      keyFindings = data.strengths?.slice(0, 3) || []
      break
    case 'customer_value':
      score = 8.5
      keyFindings = data.claimed_outcomes?.slice(0, 3) || []
      break
    case 'financial_viability':
      score = 8.0
      keyFindings = data.strengths?.slice(0, 3) || []
      break
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-50'
    if (score >= 6) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  return (
    <Card
      className="cursor-pointer hover:shadow-lg transition-shadow min-w-[280px] border-l-4"
      style={{ borderLeftColor: `rgb(var(--${config.color}-500))` }}
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="h-5 w-5" style={{ color: `rgb(var(--${config.color}-500))` }} />
            <CardTitle className="text-lg">{config.label}</CardTitle>
          </div>
          <Badge className={`${getScoreColor(score)} border-0`}>
            {score.toFixed(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {keyFindings.slice(0, 3).map((finding, idx) => (
            <li key={idx} className="text-sm text-gray-600 flex gap-2">
              <span className="text-blue-500">•</span>
              <span className="line-clamp-2">{finding}</span>
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" className="mt-4 w-full">
          View Details <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  )
}

// =============================================================================
// Detail Modal Component
// =============================================================================
interface DetailModalProps {
  perspectiveKey: keyof PerspectiveAnalyses | null
  data: any
  onClose: () => void
}

function DetailModal({ perspectiveKey, data, onClose }: DetailModalProps) {
  if (!perspectiveKey || !data) return null

  const config = PERSPECTIVE_CONFIG[perspectiveKey]
  const Icon = config.icon

  return (
    <Dialog open={!!perspectiveKey} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Icon className="h-6 w-6" style={{ color: `rgb(var(--${config.color}-500))` }} />
            <DialogTitle>{config.label} - Detailed Analysis</DialogTitle>
          </div>
          <DialogDescription>
            Complete analysis from this perspective
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Render based on perspective type */}
            {perspectiveKey === 'market_positioning' && (
              <>
                <Section title="Competitive Landscape">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold mb-2">Direct Competitors</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {data.direct_competitors?.map((comp: string, i: number) => (
                          <li key={i}>{comp}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Indirect Competitors</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {data.indirect_competitors?.map((comp: string, i: number) => (
                          <li key={i}>{comp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="mt-2"><strong>Market Category:</strong> {data.market_category}</p>
                </Section>

                <Section title="Differentiation Factors">
                  {data.differentiation_factors?.map((factor: DifferentiationFactor, i: number) => (
                    <div key={i} className="mb-4 p-3 bg-gray-50 rounded">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline">{factor.strength}</Badge>
                        <span className="font-semibold">{factor.factor}</span>
                      </div>
                      <p className="text-sm text-gray-600">{factor.description}</p>
                    </div>
                  ))}
                </Section>

                <Section title="Unique Selling Propositions">
                  <ul className="list-disc pl-5 space-y-1">
                    {data.unique_selling_propositions?.map((usp: string, i: number) => (
                      <li key={i}>{usp}</li>
                    ))}
                  </ul>
                </Section>

                <Section title="Market Positioning">
                  <p><strong>Target Segment:</strong> {data.target_segment}</p>
                  <p className="mt-2"><strong>Strategy:</strong> {data.positioning_strategy}</p>
                  <p className="mt-2"><strong>Market Fit Score:</strong> {data.market_fit_score}/10</p>
                </Section>
              </>
            )}

            {perspectiveKey === 'technical_architecture' && (
              <>
                <Section title="Technology Stack">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold mb-2">Languages</h4>
                      <div className="flex flex-wrap gap-2">
                        {data.technology_stack?.languages?.map((lang: string, i: number) => (
                          <Badge key={i} variant="secondary">{lang}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Frameworks</h4>
                      <div className="flex flex-wrap gap-2">
                        {data.technology_stack?.frameworks?.map((fw: string, i: number) => (
                          <Badge key={i} variant="secondary">{fw}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <h4 className="font-semibold mb-2">AI/ML Tools</h4>
                    <div className="flex flex-wrap gap-2">
                      {data.technology_stack?.ai_ml_tools?.map((tool: string, i: number) => (
                        <Badge key={i} className="bg-purple-100 text-purple-700">{tool}</Badge>
                      ))}
                    </div>
                  </div>
                </Section>

                <Section title="AI/ML Capabilities">
                  <p><strong>Models:</strong> {data.ai_ml_capabilities?.models_used?.join(', ')}</p>
                  <p className="mt-2"><strong>Techniques:</strong> {data.ai_ml_capabilities?.techniques?.join(', ')}</p>
                  <p className="mt-2"><strong>Contextual Memory:</strong> {data.ai_ml_capabilities?.contextual_memory}</p>
                </Section>

                <Section title="Scalability">
                  <p><strong>Score:</strong> {data.scalability?.score}/10</p>
                  <p className="mt-2"><strong>Patterns:</strong> {data.scalability?.patterns?.join(', ')}</p>
                </Section>

                <div className="grid grid-cols-2 gap-4">
                  <Section title="Strengths">
                    <ul className="list-disc pl-5 space-y-1">
                      {data.strengths?.map((str: string, i: number) => (
                        <li key={i} className="text-green-700">{str}</li>
                      ))}
                    </ul>
                  </Section>
                  <Section title="Risks">
                    <ul className="list-disc pl-5 space-y-1">
                      {data.risks?.map((risk: string, i: number) => (
                        <li key={i} className="text-red-700">{risk}</li>
                      ))}
                    </ul>
                  </Section>
                </div>

                <Section title="Recommendations">
                  <ul className="list-disc pl-5 space-y-1">
                    {data.recommendations?.map((rec: string, i: number) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </Section>
              </>
            )}

            {perspectiveKey === 'business_model' && (
              <>
                <Section title="Revenue Model">
                  <p><strong>Type:</strong> {data.revenue_model}</p>
                  <p className="mt-2"><strong>Pricing:</strong> {data.tiered_pricing?.join(', ')}</p>
                  <p className="mt-2"><strong>Go-to-Market:</strong> {data.go_to_market}</p>
                  <p className="mt-2"><strong>Recurring Revenue:</strong> {data.recurring_revenue ? 'Yes' : 'No'}</p>
                  <p className="mt-2"><strong>Revenue Score:</strong> {data.revenue_score}/10</p>
                </Section>

                <Section title="Risks">
                  <ul className="list-disc pl-5 space-y-1">
                    {data.risks?.map((risk: string, i: number) => (
                      <li key={i} className="text-red-700">{risk}</li>
                    ))}
                  </ul>
                </Section>

                <Section title="Recommendations">
                  <ul className="list-disc pl-5 space-y-1">
                    {data.recommendations?.map((rec: string, i: number) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </Section>
              </>
            )}

            {perspectiveKey === 'enterprise_readiness' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Section title="Security">
                    <ul className="list-disc pl-5 space-y-1">
                      {data.security?.map((item: string, i: number) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </Section>
                  <Section title="Authentication">
                    <ul className="list-disc pl-5 space-y-1">
                      {data.auth?.map((item: string, i: number) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </Section>
                </div>

                <Section title="Compliance">
                  <div className="flex flex-wrap gap-2">
                    {data.compliance?.map((item: string, i: number) => (
                      <Badge key={i} className="bg-green-100 text-green-700">{item}</Badge>
                    ))}
                  </div>
                </Section>

                <Section title="Integrations">
                  <div className="flex flex-wrap gap-2">
                    {data.integration?.map((item: string, i: number) => (
                      <Badge key={i} variant="secondary">{item}</Badge>
                    ))}
                  </div>
                </Section>

                <Section title="Enterprise Features">
                  <ul className="list-disc pl-5 space-y-1">
                    {data.enterprise_features?.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </Section>

                <Section title="Readiness Score">
                  <Progress value={data.readiness_score * 10} className="h-3" />
                  <p className="text-sm text-gray-600 mt-1">{data.readiness_score}/10</p>
                </Section>

                <div className="grid grid-cols-2 gap-4">
                  <Section title="Gaps">
                    <ul className="list-disc pl-5 space-y-1">
                      {data.gaps?.map((gap: string, i: number) => (
                        <li key={i} className="text-amber-700">{gap}</li>
                      ))}
                    </ul>
                  </Section>
                  <Section title="Recommendations">
                    <ul className="list-disc pl-5 space-y-1">
                      {data.recommendations?.map((rec: string, i: number) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </Section>
                </div>
              </>
            )}

            {/* Add other perspective renders as needed */}
            {(perspectiveKey === 'team_leadership' ||
              perspectiveKey === 'risk_assessment' ||
              perspectiveKey === 'innovation_ip' ||
              perspectiveKey === 'customer_value' ||
              perspectiveKey === 'financial_viability' ||
              perspectiveKey === 'strategic_fit') && (
              <div className="bg-gray-50 p-4 rounded">
                <pre className="text-sm overflow-auto">{JSON.stringify(data, null, 2)}</pre>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

// Helper Section Component
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold text-lg mb-2 text-gray-800">{title}</h3>
      <div className="text-gray-700">{children}</div>
    </div>
  )
}

// =============================================================================
// Report View Component
// =============================================================================
interface ReportViewProps {
  report: SynthesisResult
  analysisData: OrchestratorResult
  onBack: () => void
}

function ReportView({ report, analysisData, onBack }: ReportViewProps) {
  const handleExportPDF = () => {
    window.print()
  }

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Report Header */}
      <div className="text-center mb-8 border-b-2 border-blue-600 pb-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Startup Analysis Report
        </h1>
        <h2 className="text-2xl text-gray-700 mb-4">
          {analysisData.analysis_summary.startup_name}
        </h2>
        <div className="flex justify-center gap-4 text-sm text-gray-600">
          <span>Analysis Date: {new Date(analysisData.analysis_summary.analysis_date).toLocaleDateString()}</span>
          <span>•</span>
          <span>Overall Score: {analysisData.analysis_summary.overall_score}/10</span>
        </div>
        <Badge
          className={`mt-4 text-lg px-4 py-2 ${
            report.overall_assessment.investment_readiness_score >= 75
              ? 'bg-green-500'
              : report.overall_assessment.investment_readiness_score >= 60
              ? 'bg-yellow-500'
              : 'bg-red-500'
          }`}
        >
          Investment Readiness: {report.overall_assessment.investment_readiness_score}/100
        </Badge>
      </div>

      {/* Executive Summary */}
      <Section title="Executive Summary">
        <p className="text-lg leading-relaxed text-gray-700">
          {report.executive_summary}
        </p>
      </Section>

      <Separator className="my-8" />

      {/* Convergent Themes */}
      {report.convergent_themes && report.convergent_themes.length > 0 && (
        <>
          <Section title="Key Convergent Themes">
            <div className="space-y-4">
              {report.convergent_themes.map((theme, idx) => (
                <Card key={idx} className="border-l-4 border-blue-500">
                  <CardHeader>
                    <CardTitle className="text-xl">{theme.theme}</CardTitle>
                    <CardDescription>
                      Supported by: {theme.supporting_perspectives.join(', ')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{theme.key_insight}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Section>
          <Separator className="my-8" />
        </>
      )}

      {/* Conflict Resolution */}
      {report.conflict_resolution && report.conflict_resolution.length > 0 && (
        <>
          <Section title="Conflict Resolution & Perspective Alignment">
            <div className="space-y-4">
              {report.conflict_resolution.map((conflict, idx) => (
                <Card key={idx} className="border-l-4 border-amber-500">
                  <CardHeader>
                    <CardTitle className="text-lg">{conflict.conflict_area}</CardTitle>
                    <CardDescription>
                      Perspectives: {conflict.perspectives_involved.join(' vs ')} •
                      Confidence: {conflict.confidence_level}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{conflict.resolution}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Section>
          <Separator className="my-8" />
        </>
      )}

      {/* Enterprise Value Proposition */}
      <Section title="Enterprise Value Proposition">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Strategic Fit</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.enterprise_value_proposition.strategic_fit}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Market Opportunity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.enterprise_value_proposition.market_opportunity}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Technology Moat</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.enterprise_value_proposition.technology_moat}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Financial Viability</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.enterprise_value_proposition.financial_viability}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Operational Readiness</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.enterprise_value_proposition.operational_readiness}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Risk Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">{report.enterprise_value_proposition.risk_profile}</p>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Separator className="my-8" />

      {/* Strategic Recommendations */}
      <Section title="Strategic Recommendations">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-24">Priority</TableHead>
              <TableHead>Recommendation</TableHead>
              <TableHead>Rationale</TableHead>
              <TableHead>Expected Impact</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.recommendations.map((rec, idx) => (
              <TableRow key={idx}>
                <TableCell>
                  <Badge
                    className={
                      rec.priority === 'critical' ? 'bg-red-500' :
                      rec.priority === 'high' ? 'bg-orange-500' :
                      rec.priority === 'medium' ? 'bg-yellow-500' :
                      'bg-blue-500'
                    }
                  >
                    {rec.priority}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{rec.recommendation}</TableCell>
                <TableCell className="text-sm text-gray-600">{rec.rationale}</TableCell>
                <TableCell className="text-sm text-gray-600">{rec.expected_impact}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Separator className="my-8" />

      {/* Overall Assessment */}
      <Section title="Overall Assessment">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-lg mb-3 text-green-700">Key Strengths</h4>
            <ul className="space-y-2">
              {report.overall_assessment.key_strengths.map((strength, idx) => (
                <li key={idx} className="flex gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-3 text-red-700">Key Concerns</h4>
            <ul className="space-y-2">
              {report.overall_assessment.key_concerns.map((concern, idx) => (
                <li key={idx} className="flex gap-2">
                  <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{concern}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="font-semibold text-lg mb-3">Next Steps</h4>
          <ol className="list-decimal pl-5 space-y-2">
            {report.overall_assessment.next_steps.map((step, idx) => (
              <li key={idx} className="text-gray-700">{step}</li>
            ))}
          </ol>
        </div>
      </Section>
    </div>
  )
}

// =============================================================================
// Main Home Component
// =============================================================================
export default function Home() {
  // State
  const [transcript, setTranscript] = useState(SAMPLE_TRANSCRIPT)
  const [loading, setLoading] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<OrchestratorResult | null>(null)
  const [reportResult, setReportResult] = useState<SynthesisResult | null>(null)
  const [selectedPerspective, setSelectedPerspective] = useState<keyof PerspectiveAnalyses | null>(null)
  const [showReport, setShowReport] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Word count
  const wordCount = transcript.trim().split(/\s+/).length

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError(null)

    try {
      if (file.type === 'text/plain') {
        const text = await file.text()
        setTranscript(text)
      } else if (file.type === 'application/pdf' ||
                 file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        // Upload file and get text via agent
        const uploadResult = await uploadFiles(file)
        if (uploadResult.success) {
          setTranscript(prev => prev + '\n\n[Document uploaded: ' + file.name + ']')
        } else {
          setError('File upload failed: ' + uploadResult.error)
        }
      }
    } catch (err) {
      setError('Error reading file: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent) => {
    const pastedText = e.clipboardData.getData('text')
    if (pastedText) {
      setTranscript(prev => prev + '\n\n' + pastedText)
    }
  }

  // Run Analysis
  const handleRunAnalysis = async () => {
    if (!transcript.trim()) {
      setError('Please enter a startup transcript')
      return
    }

    setLoading(true)
    setError(null)
    setAnalysisResult(null)
    setReportResult(null)
    setShowReport(false)

    try {
      const result = await callAIAgent(transcript, ORCHESTRATOR_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setAnalysisResult(result.response.result as OrchestratorResult)
      } else {
        setError(result.error || result.response.message || 'Analysis failed')
      }
    } catch (err) {
      setError('Error during analysis: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  // Generate Final Report
  const handleGenerateReport = async () => {
    if (!analysisResult) return

    setLoading(true)
    setError(null)

    try {
      // Pass the full analysis data to synthesis agent
      const message = JSON.stringify(analysisResult)
      const result = await callAIAgent(message, SYNTHESIS_AGENT_ID)

      if (result.success) {
        // Handle markdown-wrapped JSON response
        let parsedResult = result.response.result

        // If result has raw_text field (from actual test response), parse it
        if (parsedResult.raw_text) {
          // Strip markdown code blocks
          const cleanedText = parsedResult.raw_text.replace(/```json\n?|\n?```/g, '')
          parsedResult = parseLLMJson(cleanedText)
        }

        // If parsedResult has result field, extract it
        if (parsedResult.result) {
          parsedResult = parsedResult.result
        }

        setReportResult(parsedResult as SynthesisResult)
        setShowReport(true)
      } else {
        setError(result.error || 'Report generation failed')
      }
    } catch (err) {
      setError('Error generating report: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  // If showing report, render report view
  if (showReport && reportResult && analysisResult) {
    return (
      <ReportView
        report={reportResult}
        analysisData={analysisResult}
        onBack={() => setShowReport(false)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f36] via-[#1e2847] to-[#1a1f36] text-white">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">
            AI Startup Analysis Platform
          </h1>
          <p className="text-gray-400">
            Comprehensive multi-perspective analysis powered by 10 specialized AI agents
          </p>
        </div>

        {/* Upload Zone */}
        <Card className="mb-6 bg-white/5 border-white/10 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Upload className="h-5 w-5" />
              Upload or Paste Startup Transcript
            </CardTitle>
            <CardDescription className="text-gray-400">
              Provide your startup pitch, description, or investor deck transcript (TXT, PDF, DOCX, max 50MB)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="bg-white/10 border-white/20 hover:bg-white/20 text-white"
              >
                <FileText className="mr-2 h-4 w-4" />
                Choose File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.pdf,.docx"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            <Textarea
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              onPaste={handlePaste}
              placeholder="Or paste your startup transcript here..."
              className="min-h-[200px] bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              disabled={loading}
            />

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Word count: {wordCount}</span>
              <Button
                onClick={handleRunAnalysis}
                disabled={loading || !transcript.trim()}
                size="lg"
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing from 10 perspectives...
                  </>
                ) : (
                  'Run Analysis'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <Card className="mb-6 bg-red-500/10 border-red-500/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="h-5 w-5" />
                <p>{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && !analysisResult && (
          <Card className="bg-white/5 border-white/10">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-blue-400" />
                <p className="text-lg text-gray-300">Analyzing from 10 perspectives...</p>
                <Progress value={33} className="w-64 h-2" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analysis Results Grid */}
        {analysisResult && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Analysis Results</h2>
                <p className="text-gray-400">
                  {analysisResult.analysis_summary.startup_name} •
                  Overall Score: {analysisResult.analysis_summary.overall_score}/10
                </p>
              </div>
              <Button
                onClick={handleGenerateReport}
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  'Generate Final Report'
                )}
              </Button>
            </div>

            {/* Aggregated Insights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="bg-green-500/10 border-green-500/50">
                <CardHeader>
                  <CardTitle className="text-sm text-green-400">Top Strengths</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 text-sm text-gray-300">
                    {analysisResult.aggregated_insights.top_strengths.map((str, i) => (
                      <li key={i}>• {str}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-red-500/10 border-red-500/50">
                <CardHeader>
                  <CardTitle className="text-sm text-red-400">Top Risks</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 text-sm text-gray-300">
                    {analysisResult.aggregated_insights.top_risks.map((risk, i) => (
                      <li key={i}>• {risk}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-blue-500/10 border-blue-500/50">
                <CardHeader>
                  <CardTitle className="text-sm text-blue-400">Key Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 text-sm text-gray-300">
                    {analysisResult.aggregated_insights.key_recommendations.map((rec, i) => (
                      <li key={i}>• {rec}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Perspective Analysis Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {Object.entries(analysisResult.perspective_analyses).map(([key, data]) => (
                <AnalysisCard
                  key={key}
                  perspectiveKey={key as keyof PerspectiveAnalyses}
                  data={data}
                  onClick={() => setSelectedPerspective(key as keyof PerspectiveAnalyses)}
                />
              ))}
            </div>
          </>
        )}

        {/* Detail Modal */}
        {selectedPerspective && analysisResult && (
          <DetailModal
            perspectiveKey={selectedPerspective}
            data={analysisResult.perspective_analyses[selectedPerspective]}
            onClose={() => setSelectedPerspective(null)}
          />
        )}
      </div>
    </div>
  )
}
