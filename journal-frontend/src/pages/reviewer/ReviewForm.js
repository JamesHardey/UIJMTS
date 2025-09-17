import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon, ArrowLeftIcon, StarIcon, AcademicCapIcon,
  CheckCircleIcon, ExclamationTriangleIcon, PaperClipIcon,
  EyeIcon, PencilIcon, ClockIcon
} from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const ReviewForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getManuscriptById, addReview } = useDataStore();
  const [manuscript, setManuscript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('review');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm();

  useEffect(() => {
    const loadManuscript = () => {
      setLoading(true);
      const manuscriptData = getManuscriptById(parseInt(id));
      setManuscript(manuscriptData);
      setLoading(false);
    };
    loadManuscript();
  }, [id, getManuscriptById]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const reviewData = {
        manuscript_id: parseInt(id),
        reviewer_id: user?.id || 1,
        reviewer_name: user?.name || 'Reviewer',
        submitted_date: new Date().toISOString(),
        overall_rating: parseFloat(data.overall_rating),
        technical_quality: parseFloat(data.technical_quality),
        originality: parseFloat(data.originality),
        clarity: parseFloat(data.clarity),
        methodology: parseFloat(data.methodology),
        significance: parseFloat(data.significance),
        recommendation: data.recommendation,
        summary: data.summary,
        comments_to_author: data.comments_to_author,
        comments_to_editor: data.comments_to_editor,
        strengths: data.strengths,
        weaknesses: data.weaknesses,
        suggestions: data.suggestions
      };

      addReview(reviewData);
      toast.success('Review submitted successfully!');
      navigate('/reviewer/dashboard');
    } catch (error) {
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const RatingInput = ({ name, label, description, value, onChange }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <p className="text-xs text-gray-500">{description}</p>
      <div className="flex items-center space-x-2">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => onChange(rating)}
            className={`p-2 rounded-lg transition-colors ${
              value >= rating
                ? 'text-yellow-500 bg-yellow-50'
                : 'text-gray-300 hover:text-yellow-400'
            }`}
          >
            <StarIcon className="h-6 w-6" />
          </button>
        ))}
        <span className="ml-2 text-sm font-medium text-gray-700">
          {value}/5
        </span>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!manuscript) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Manuscript not found</h3>
          <p className="text-gray-600">The manuscript you're trying to review doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/reviewer/dashboard')}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Review Manuscript
                </h1>
                <p className="text-gray-600 mt-1">
                  Faculty of Computing Journal Management System - Submit Review
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-full">
                <AcademicCapIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Manuscript Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Manuscript Information</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Title</h4>
                  <p className="text-sm text-gray-700">{manuscript.title}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Authors</h4>
                  <p className="text-sm text-gray-700">{manuscript.authors.join(', ')}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Abstract</h4>
                  <p className="text-sm text-gray-700 line-clamp-4">{manuscript.abstract}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Keywords</h4>
                  <div className="flex flex-wrap gap-1">
                    {manuscript.keywords?.map((keyword, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Submitted Date</h4>
                  <p className="text-sm text-gray-700">{format(new Date(manuscript.submitted_date), 'MMM dd, yyyy')}</p>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Review Deadline</span>
                    <span className="font-medium text-gray-900">
                      {format(new Date(new Date(manuscript.submitted_date).getTime() + 30 * 24 * 60 * 60 * 1000), 'MMM dd, yyyy')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Review Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Review Form</h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setActiveTab('review')}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      activeTab === 'review'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Review
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      activeTab === 'preview'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {activeTab === 'review' && (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  {/* Ratings Section */}
                  <div className="space-y-6">
                    <h4 className="text-md font-semibold text-gray-900">Ratings</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <RatingInput
                        name="overall_rating"
                        label="Overall Rating"
                        description="Your overall assessment of the manuscript"
                        value={watch('overall_rating') || 0}
                        onChange={(value) => setValue('overall_rating', value)}
                      />
                      
                      <RatingInput
                        name="technical_quality"
                        label="Technical Quality"
                        description="Quality of the technical content and methodology"
                        value={watch('technical_quality') || 0}
                        onChange={(value) => setValue('technical_quality', value)}
                      />
                      
                      <RatingInput
                        name="originality"
                        label="Originality"
                        description="Novelty and originality of the research"
                        value={watch('originality') || 0}
                        onChange={(value) => setValue('originality', value)}
                      />
                      
                      <RatingInput
                        name="clarity"
                        label="Clarity"
                        description="Clarity of presentation and writing"
                        value={watch('clarity') || 0}
                        onChange={(value) => setValue('clarity', value)}
                      />
                      
                      <RatingInput
                        name="methodology"
                        label="Methodology"
                        description="Soundness of the research methodology"
                        value={watch('methodology') || 0}
                        onChange={(value) => setValue('methodology', value)}
                      />
                      
                      <RatingInput
                        name="significance"
                        label="Significance"
                        description="Significance and impact of the research"
                        value={watch('significance') || 0}
                        onChange={(value) => setValue('significance', value)}
                      />
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="space-y-4">
                    <h4 className="text-md font-semibold text-gray-900">Recommendation</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          value="accept"
                          {...register('recommendation', { required: 'Please select a recommendation' })}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="ml-3">
                          <div className="flex items-center">
                            <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                            <span className="font-medium text-gray-900">Accept</span>
                          </div>
                          <p className="text-sm text-gray-600">Publish as is</p>
                        </div>
                      </label>
                      
                      <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          value="minor_revision"
                          {...register('recommendation')}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="ml-3">
                          <div className="flex items-center">
                            <PencilIcon className="h-5 w-5 text-yellow-600 mr-2" />
                            <span className="font-medium text-gray-900">Minor Revision</span>
                          </div>
                          <p className="text-sm text-gray-600">Minor changes required</p>
                        </div>
                      </label>
                      
                      <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          value="major_revision"
                          {...register('recommendation')}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="ml-3">
                          <div className="flex items-center">
                            <ExclamationTriangleIcon className="h-5 w-5 text-orange-600 mr-2" />
                            <span className="font-medium text-gray-900">Major Revision</span>
                          </div>
                          <p className="text-sm text-gray-600">Substantial changes required</p>
                        </div>
                      </label>
                      
                      <label className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          value="reject"
                          {...register('recommendation')}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        <div className="ml-3">
                          <div className="flex items-center">
                            <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mr-2" />
                            <span className="font-medium text-gray-900">Reject</span>
                          </div>
                          <p className="text-sm text-gray-600">Not suitable for publication</p>
                        </div>
                      </label>
                    </div>
                    {errors.recommendation && (
                      <p className="text-red-600 text-sm">{errors.recommendation.message}</p>
                    )}
                  </div>

                  {/* Review Summary */}
                  <div className="space-y-4">
                    <h4 className="text-md font-semibold text-gray-900">Review Summary</h4>
                    <textarea
                      {...register('summary', { required: 'Review summary is required' })}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Provide a brief summary of your review..."
                    />
                    {errors.summary && (
                      <p className="text-red-600 text-sm">{errors.summary.message}</p>
                    )}
                  </div>

                  {/* Comments to Author */}
                  <div className="space-y-4">
                    <h4 className="text-md font-semibold text-gray-900">Comments to Author</h4>
                    <textarea
                      {...register('comments_to_author', { required: 'Comments to author are required' })}
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Provide detailed comments for the author..."
                    />
                    {errors.comments_to_author && (
                      <p className="text-red-600 text-sm">{errors.comments_to_author.message}</p>
                    )}
                  </div>

                  {/* Comments to Editor */}
                  <div className="space-y-4">
                    <h4 className="text-md font-semibold text-gray-900">Comments to Editor</h4>
                    <textarea
                      {...register('comments_to_editor')}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Provide confidential comments for the editor..."
                    />
                  </div>

                  {/* Strengths and Weaknesses */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-md font-semibold text-gray-900">Strengths</h4>
                      <textarea
                        {...register('strengths')}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="List the main strengths of the manuscript..."
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="text-md font-semibold text-gray-900">Weaknesses</h4>
                      <textarea
                        {...register('weaknesses')}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="List the main weaknesses of the manuscript..."
                      />
                    </div>
                  </div>

                  {/* Suggestions */}
                  <div className="space-y-4">
                    <h4 className="text-md font-semibold text-gray-900">Suggestions for Improvement</h4>
                    <textarea
                      {...register('suggestions')}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Provide specific suggestions for improvement..."
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => navigate('/reviewer/dashboard')}
                      className="px-6 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="h-4 w-4" />
                          <span>Submit Review</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'preview' && (
                <div className="space-y-6">
                  <h4 className="text-md font-semibold text-gray-900">Review Preview</h4>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <p className="text-gray-600">Preview functionality will show a formatted version of your review before submission.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewForm;
