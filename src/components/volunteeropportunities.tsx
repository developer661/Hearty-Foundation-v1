import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Building2, Clock, Heart, Users, Award, TrendingUp, Shield, AlertTriangle, Star, Utensils } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Opportunity {
  id: string;
  title: string;
  description: string;
  category: string;
  institution_name: string;
  location: string;
  urgency: string;
  status: string;
  kamils_law_required: boolean;
  frequency: string | null;
  volunteers_required: number | null;
  activity_duration: string | null;
  tags: string[] | null;
  shared_meals: boolean;
  friendly_environment: boolean;
  certificate_available: boolean;
  volunteer_benefits: string | null;
  matchScore?: number;
}

interface VolunteerOpportunitiesProps {
  onBack: () => void;
  onRegister: () => void;
  onContact: () => void;
}

function calculateMatchScore(opp: Opportunity, interests: string[], skills: string[], categoryInterests: string[]): number {
  const volunteerKeywords = [
    ...categoryInterests,
    ...interests,
    ...skills,
  ].map(k => k.toLowerCase());

  if (volunteerKeywords.length === 0) return 0;

  const oppKeywords = [
    opp.category,
    ...(opp.tags ?? []),
    ...opp.description.split(/\W+/).filter(w => w.length > 3),
  ].map(k => k.toLowerCase());

  let score = 0;
  for (const vk of volunteerKeywords) {
    for (const ok of oppKeywords) {
      if (ok.includes(vk) || vk.includes(ok)) score++;
    }
  }
  return score;
}

export const VolunteerOpportunities = ({ onBack, onRegister, onContact }: VolunteerOpportunitiesProps) => {
  const { userProfile } = useAuth();
  const [urgentOpportunities, setUrgentOpportunities] = useState<Opportunity[]>([]);
  const [ongoingOpportunities, setOngoingOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  const isVerified = userProfile?.verification_status === 'verified';

  useEffect(() => {
    fetchOpportunities();
  }, [userProfile]);

  const fetchOpportunities = async () => {
    const fields = 'id, title, description, category, institution_name, location, urgency, status, kamils_law_required, frequency, volunteers_required, activity_duration, tags, shared_meals, friendly_environment, certificate_available, volunteer_benefits';

    let urgentQ = supabase
      .from('opportunities')
      .select(fields)
      .eq('status', 'active')
      .eq('urgency', 'urgent')
      .order('created_at', { ascending: false })
      .limit(12);

    let ongoingQ = supabase
      .from('opportunities')
      .select(fields)
      .eq('status', 'active')
      .eq('urgency', 'ongoing')
      .order('created_at', { ascending: false })
      .limit(8);

    if (!isVerified) {
      urgentQ = urgentQ.eq('kamils_law_required', false);
      ongoingQ = ongoingQ.eq('kamils_law_required', false);
    }

    const [{ data: urgentData }, { data: ongoingData }] = await Promise.all([urgentQ, ongoingQ]);

    const interests: string[] = userProfile?.interests ?? [];
    const skills: string[] = userProfile?.skills ?? [];
    const categoryInterests: string[] = (userProfile as any)?.category_interests ?? [];

    const score = (opp: Opportunity) => calculateMatchScore(opp, interests, skills, categoryInterests);

    const scored = (arr: Opportunity[] | null) =>
      (arr ?? [])
        .map(o => ({ ...o, matchScore: score(o) }))
        .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));

    setUrgentOpportunities(scored(urgentData));
    setOngoingOpportunities(scored(ongoingData));
    setLoading(false);
  };

  const getCategoryColor = (category: string): string => {
    const map: Record<string, string> = {
      'Teaching & Tutoring': 'bg-blue-100 text-blue-700 border-blue-300',
      'Mentoring Programs': 'bg-green-100 text-green-700 border-green-300',
      'Arts & Music Education': 'bg-pink-100 text-pink-700 border-pink-300',
      'Sports & Physical Activities': 'bg-orange-100 text-orange-700 border-orange-300',
      'Technology & Digital Skills': 'bg-cyan-100 text-cyan-700 border-cyan-300',
      'Language Learning Support': 'bg-teal-100 text-teal-700 border-teal-300',
      'Healthcare Support': 'bg-red-100 text-red-700 border-red-300',
      'Environmental & Nature': 'bg-emerald-100 text-emerald-700 border-emerald-300',
      'Community Outreach': 'bg-yellow-100 text-yellow-700 border-yellow-300',
      'Food & Nutrition': 'bg-lime-100 text-lime-700 border-lime-300',
      'Mental Health & Wellbeing': 'bg-violet-100 text-violet-700 border-violet-300',
      'Senior Care': 'bg-amber-100 text-amber-700 border-amber-300',
      'Children & Youth Support': 'bg-rose-100 text-rose-700 border-rose-300',
      'Animal Welfare': 'bg-indigo-100 text-indigo-700 border-indigo-300',
      'Crisis & Emergency Response': 'bg-red-100 text-red-700 border-red-300',
    };
    return map[category] ?? 'bg-gray-100 text-gray-700 border-gray-300';
  };

  const hasMatchingProfile = userProfile && (
    ((userProfile as any).category_interests?.length > 0) ||
    (userProfile.interests?.length > 0) ||
    (userProfile.skills?.length > 0)
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <header className="bg-white border-b-4 border-red-600 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-700 hover:text-red-600 transition-colors font-medium"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-red-600">Join Our Volunteer Community</h1>
            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Your Time. Their Opportunities
          </h2>
          <p className="text-base text-gray-600 mb-8">
            Share your knowledge, skills and passions to help children and young people in need learn, grow and shape their own futures. Find volunteering opportunities that match your interests, skills and availability.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onRegister}
              className="px-8 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Find volunteering opportunities
            </button>
            <button
              onClick={onContact}
              className="px-8 py-4 bg-white text-red-600 border-2 border-red-600 rounded-lg hover:bg-red-50 transition-colors font-bold text-lg"
            >
              Join our community
            </button>
          </div>
        </div>

        {hasMatchingProfile && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
            <Star className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800">
              Opportunities are ranked by how well they match your interests, skills, and selected volunteering categories.
              The best matches appear first.
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-red-600">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">850+</div>
                <div className="text-sm text-gray-600">Active Volunteers</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-600">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">12,500+</div>
                <div className="text-sm text-gray-600">Hours Contributed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-600">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Heart className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">3,200+</div>
                <div className="text-sm text-gray-600">Lives Impacted</div>
              </div>
            </div>
          </div>
        </div>

        {/* Urgent Opportunities */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-8 h-8 text-red-600" />
                Your next opportunity to make a difference.
              </h3>
              <p className="text-gray-600 mt-2">
                Explore real needs published by nonprofits and institutions supporting children and young people. Find an opportunity that matches your skills, interests and availability.
                {hasMatchingProfile && <span className="text-blue-600 ml-1">(sorted by match)</span>}
              </p>
            </div>
            <div className="px-4 py-2 bg-red-100 text-red-700 rounded-full font-semibold">
              {urgentOpportunities.length} Open Positions
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {urgentOpportunities.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opp={opp}
                  variant="urgent"
                  categoryColor={getCategoryColor(opp.category)}
                  onApply={onRegister}
                  onMoreInfo={onContact}
                  showMatchScore={!!hasMatchingProfile}
                />
              ))}
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-8 mb-12 border-2 border-red-200">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Award className="w-6 h-6 text-red-600" />
            Partner Organizations We Support
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-gray-700">
            {['Warsaw Community Schools', 'Integration Center', 'Youth Development Foundation', "Children's Library Network", 'Creative Kids Foundation', 'Health & Wellness Centers', 'Sports Academy', 'Community Arts Program'].map(org => (
              <div key={org} className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                {org}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-8 mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Voices from Our Community
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { text: 'Volunteering with Hearty Foundation has been the most rewarding experience of my life. Seeing the children\'s faces light up when they finally understand a math concept makes every minute worth it.', name: 'Anna Kowalska', role: 'Math Tutor, 2 years', initials: 'AK', color: 'bg-red-100 text-red-600' },
              { text: 'The foundation gave me hope when I needed it most. My volunteer tutor helped me improve my English and now I can communicate confidently. I\'m forever grateful!', name: 'Maria Hassan', role: 'Student Beneficiary', initials: 'MH', color: 'bg-blue-100 text-blue-600' },
              { text: 'I joined as a sports coach and found a second family. The community here is incredible, and knowing we\'re making a real difference keeps me coming back every week.', name: 'Piotr Wiśniewski', role: 'Sports Coach, 3 years', initials: 'PW', color: 'bg-green-100 text-green-600' },
            ].map(t => (
              <div key={t.name} className="bg-white rounded-lg p-6 shadow-md">
                <div className="text-4xl mb-4">"</div>
                <p className="text-gray-700 italic mb-4">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${t.color} rounded-full flex items-center justify-center`}>
                    <span className="font-bold">{t.initials}</span>
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{t.name}</div>
                    <div className="text-sm text-gray-600">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ongoing Opportunities */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-3xl font-bold text-gray-900">Ongoing Opportunities</h3>
              <p className="text-gray-600 mt-2">
                Long-term commitments for sustained impact
                {hasMatchingProfile && <span className="text-blue-600 ml-1">(sorted by match)</span>}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {ongoingOpportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opp={opp}
                variant="ongoing"
                categoryColor={getCategoryColor(opp.category)}
                onApply={onRegister}
                showMatchScore={!!hasMatchingProfile}
              />
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-12 text-center text-white">
          <h3 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Make a Difference?
          </h3>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join our community of dedicated volunteers and help us create lasting impact in children's lives. Every hour you give makes a world of difference.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onRegister}
              className="px-10 py-4 bg-white text-red-600 rounded-lg hover:bg-gray-100 transition-colors font-bold text-lg shadow-lg"
            >
              Register Now
            </button>
            <button
              onClick={onContact}
              className="px-10 py-4 bg-transparent border-2 border-white text-white rounded-lg hover:bg-white hover:text-red-600 transition-colors font-bold text-lg"
            >
              Get More Information
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OpportunityCardProps {
  opp: Opportunity;
  variant: 'urgent' | 'ongoing';
  categoryColor: string;
  onApply: () => void;
  onMoreInfo?: () => void;
  showMatchScore: boolean;
}

const OpportunityCard = ({ opp, variant, categoryColor, onApply, onMoreInfo, showMatchScore }: OpportunityCardProps) => {
  const isUrgent = variant === 'urgent';

  return (
    <div className={`bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 overflow-hidden flex flex-col h-full ${
      isUrgent ? 'border-2 border-red-200' : 'border border-gray-200'
    }`}>
      {isUrgent && (
        <div className="bg-gradient-to-r from-red-500 to-red-600 px-4 py-2">
          <div className="flex items-center justify-between">
            <span className="text-white text-sm font-bold uppercase">Urgent</span>
            <div className="flex items-center gap-2">
              {opp.kamils_law_required && (
                <span className="flex items-center gap-1 text-xs font-semibold text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full">
                  <Shield className="w-3 h-3" />
                  Kamil's Law
                </span>
              )}
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${categoryColor}`}>
                {opp.category}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="p-6 flex flex-col flex-grow">
        {!isUrgent && (
          <div className="flex items-start justify-between mb-4">
            <h4 className="text-xl font-bold text-gray-900 flex-1">{opp.title}</h4>
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
              {opp.kamils_law_required && (
                <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                  <Shield className="w-3 h-3" />
                  Kamil's Law
                </span>
              )}
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${categoryColor}`}>
                {opp.category}
              </span>
            </div>
          </div>
        )}

        {isUrgent && (
          <h4 className="text-xl font-bold text-gray-900 mb-3">{opp.title}</h4>
        )}

        {showMatchScore && (opp.matchScore ?? 0) > 0 && (
          <div className="flex items-center gap-1.5 mb-3 text-xs text-blue-700 bg-blue-50 px-2 py-1 rounded-full w-fit">
            <Star className="w-3 h-3 fill-blue-500 text-blue-500" />
            <span className="font-semibold">Matches your profile</span>
          </div>
        )}

        <div className="relative mb-4 min-h-[3.75rem]">
          <p className={`text-gray-600 text-sm line-clamp-3 min-h-[3.75rem] ${isUrgent ? 'pr-20' : ''}`}>{opp.description}</p>
          {isUrgent && onMoreInfo && (
            <button
              onClick={onMoreInfo}
              className="absolute bottom-0 right-0 text-sm font-semibold text-gray-900 underline underline-offset-2 hover:text-red-600 transition-colors"
            >
              More info
            </button>
          )}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-start gap-2 text-sm text-gray-700">
            <Building2 className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
            <span className="font-medium">{opp.institution_name}</span>
          </div>
          <div className="flex items-start gap-2 text-sm text-gray-700">
            <MapPin className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
            <span>{opp.location}</span>
          </div>
          {opp.frequency && (
            <div className="flex items-start gap-2 text-sm text-gray-700">
              <Clock className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
              <span>{opp.frequency}{opp.activity_duration ? ` · ${opp.activity_duration}` : ''}</span>
            </div>
          )}
          {opp.volunteers_required && (
            <div className="flex items-start gap-2 text-sm text-gray-700">
              <Users className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
              <span>{opp.volunteers_required} volunteer{opp.volunteers_required !== 1 ? 's' : ''} needed</span>
            </div>
          )}
        </div>

        {(opp.shared_meals || opp.friendly_environment || opp.certificate_available) && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {opp.shared_meals && (
              <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
                <Utensils className="w-3 h-3" />Meals
              </span>
            )}
            {opp.friendly_environment && (
              <span className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
                <Heart className="w-3 h-3" />Friendly
              </span>
            )}
            {opp.certificate_available && (
              <span className="flex items-center gap-1 text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                <Award className="w-3 h-3" />Certificate
              </span>
            )}
          </div>
        )}

        {opp.kamils_law_required && (
          <div className="flex items-start gap-2 mb-4 p-2 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800">
              According to Kamil's Law proper documentation is required to use this opportunity
            </p>
          </div>
        )}

        <button
          onClick={onApply}
          className={`w-full mt-auto py-3 rounded-lg font-semibold transition-colors ${
            isUrgent
              ? 'bg-gray-700 text-white hover:bg-gray-800'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
          }`}
        >
          {isUrgent ? 'Apply Now' : 'Learn More'}
        </button>
      </div>
    </div>
  );
};
