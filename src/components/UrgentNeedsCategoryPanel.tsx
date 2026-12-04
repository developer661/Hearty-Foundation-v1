import { useEffect, useState } from 'react';
import { X, Shield, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface UrgentNeed {
  id: string;
  title: string;
  description: string;
  location: string;
  institution_name: string;
  kamils_law_required: boolean;
}

interface UrgentNeedsCategoryPanelProps {
  category: string | null;
  onClose: () => void;
}

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Teaching & Tutoring':
    'Help children and young people improve their academic skills through tutoring, language lessons and educational activities. Share your knowledge to build their confidence and help them overcome learning challenges.',
  'Mentorship Programs':
    'Support young people in discovering their strengths, setting goals and exploring future career opportunities. Share your experience and inspire them to make informed decisions about their future.',
  'Arts & Music Education':
    'Inspire creativity through music, painting, dance, theatre and other artistic activities. Help children discover their talents, express themselves and develop new passions.',
  'Sports & Physical Activities':
    'Encourage children and young people to lead active and healthy lives through sports, games and physical activities. Help them develop teamwork, self-confidence and perseverance while having fun.',
  'Technology & Digital Skills':
    'Introduce children and young people to the world of technology through coding, robotics, digital tools and other innovative activities. Help them develop future-ready skills and gain confidence in navigating an increasingly digital world.',
};

// Urgent needs in the database use broader category names; map them to the
// closest menu category so the examples actually appear.
const CATEGORY_ALIASES: Record<string, string[]> = {
  'Teaching & Tutoring': ['Teaching & Tutoring', 'Education', 'Language Learning Support'],
  'Mentorship Programs': ['Mentorship Programs', 'Mentoring Programs'],
  'Arts & Music Education': ['Arts & Music Education'],
  'Sports & Physical Activities': ['Sports & Physical Activities'],
  'Technology & Digital Skills': ['Technology & Digital Skills'],
  'Language Learning Support': ['Language Learning Support', 'Education'],
};

export const UrgentNeedsCategoryPanel = ({ category, onClose }: UrgentNeedsCategoryPanelProps) => {
  const { userProfile } = useAuth();
  const [needs, setNeeds] = useState<UrgentNeed[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!category) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    (async () => {
      setLoading(true);
      let query = supabase
        .from('opportunities')
        .select('id, title, description, location, institution_name, kamils_law_required')
        .eq('urgency', 'urgent')
        .eq('status', 'active')
        .in('category', CATEGORY_ALIASES[category] ?? [category])
        .order('created_at', { ascending: false })
        .limit(2);
      if (userProfile?.verification_status !== 'verified') {
        query = query.eq('kamils_law_required', false);
      }
      const { data } = await query;
      setNeeds((data ?? []) as UrgentNeed[]);
      setLoading(false);
    })();

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [category, onClose, userProfile]);

  if (!category) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-gray-900/60 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="urgent-needs-category-title"
        className="relative w-full max-w-6xl bg-gray-50 rounded-2xl shadow-2xl my-8 sm:my-12"
        style={{ minHeight: '70vh' }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close category"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 p-2 rounded-full text-gray-600 bg-white border border-red-200 hover:text-white hover:bg-red-600 hover:border-red-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="px-6 sm:px-10 lg:px-14 pt-12 sm:pt-14 pb-10">
          <p className="text-sm font-bold uppercase tracking-widest text-red-600 mb-3">Urgent Needs</p>
          <h2 id="urgent-needs-category-title" className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-4">
            {category}
          </h2>
          {CATEGORY_DESCRIPTIONS[category] && (
            <p className="text-lg text-gray-700 leading-relaxed max-w-3xl mb-8">
              {CATEGORY_DESCRIPTIONS[category]}
            </p>
          )}

          <h3 className="text-sm font-bold uppercase tracking-widest text-red-600 mb-4">
            Example urgent needs
          </h3>

          {loading && <p className="text-gray-600">Loading urgent needs...</p>}

          {!loading && needs.length === 0 && (
            <p className="text-gray-600 bg-white border border-red-100 rounded-xl p-6">
              Currently there are no needs related to this category.
            </p>
          )}

          {!loading && needs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {needs.map((need) => (
                <div
                  key={need.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-gray-900 leading-snug">{need.title}</h4>
                    <span className="flex-shrink-0 text-xs font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                      URGENT
                    </span>
                  </div>
                  {need.kamils_law_required && (
                    <span className="inline-flex items-center gap-1 self-start text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      <Shield className="w-3 h-3" />
                      Kamil's Law
                    </span>
                  )}
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{need.description}</p>
                  <div className="mt-auto pt-2 border-t border-gray-100 space-y-1">
                    <div className="flex items-center gap-1 text-xs text-gray-700">
                      <MapPin className="w-3 h-3 text-red-500 flex-shrink-0" />
                      <span className="line-clamp-1">{need.location}</span>
                    </div>
                    <div className="text-xs text-gray-500 font-medium line-clamp-1">{need.institution_name}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
