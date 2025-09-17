import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { 
  DocumentTextIcon,
  UserIcon,
  TagIcon,
  AcademicCapIcon,
  ArrowLeftIcon,
  PaperClipIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import { toast } from 'react-toastify';

const ManuscriptSubmission = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // For revision mode
  const { user } = useAuthStore();
  const { getManuscriptById, addManuscript, updateManuscript } = useDataStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [keywords, setKeywords] = useState([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isRevision, setIsRevision] = useState(false);
  const [originalManuscript, setOriginalManuscript] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm();

  // Check if this is a revision
  React.useEffect(() => {
    if (id) {
      const manuscript = getManuscriptById(parseInt(id));
      if (manuscript) {
        setIsRevision(true);
        setOriginalManuscript(manuscript);
        setValue('title', manuscript.title);
        setValue('abstract', manuscript.abstract);
        setKeywords(manuscript.keywords || []);
        setValue('journal', manuscript.journal);
      }
    }
  }, [id, getManuscriptById, setValue]);

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (keywordToRemove) => {
    setKeywords(keywords.filter(keyword => keyword !== keywordToRemove));
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type === 'application/pdf') {
        setUploadedFile(file);
      } else {
        toast.error('Please upload a PDF file');
      }
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  const onSubmit = async (data) => {
    if (keywords.length === 0) {
      toast.error('Please add at least one keyword');
      return;
    }

    if (!uploadedFile && !isRevision) {
      toast.error('Please upload a manuscript file');
      return;
    }

    setIsSubmitting(true);

    try {
      const manuscriptData = {
        title: data.title,
        abstract: data.abstract,
        keywords: keywords,
        journal: data.journal || 'Faculty of Computing Journal',
        authors: [user.name],
        file_url: uploadedFile ? URL.createObjectURL(uploadedFile) : originalManuscript?.file_url,
        revision_round: isRevision ? (originalManuscript?.revision_round || 1) + 1 : 1
      };

      if (isRevision) {
        updateManuscript(parseInt(id), {
          ...manuscriptData,
          status: 'submitted',
          last_updated: new Date().toISOString()
        });
        toast.success('Manuscript revision submitted successfully!');
      } else {
        addManuscript(manuscriptData);
        toast.success('Manuscript submitted successfully!');
      }

      navigate('/manuscripts');
    } catch (error) {
      toast.error('Failed to submit manuscript. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/manuscripts')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {isRevision ? 'Revise Manuscript' : 'Submit Manuscript'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {isRevision 
                    ? 'Submit a revised version of your manuscript'
                    : 'Submit a new research manuscript for publication'
                  }
                </p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3 rounded-lg">
              <DocumentTextIcon className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <form onSubmit={handleSubmit(onSubmit)} className="p-8">
            {/* Manuscript Title */}
            <div className="mb-6">
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                Manuscript Title *
              </label>
              <input
                {...register('title', { required: 'Title is required' })}
                type="text"
                className={`block w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors ${
                  errors.title ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter the title of your manuscript"
              />
              {errors.title && (
                <p className="text-sm text-red-600 mt-1">{errors.title.message}</p>
              )}
            </div>

            {/* Abstract */}
            <div className="mb-6">
              <label htmlFor="abstract" className="block text-sm font-semibold text-gray-700 mb-2">
                Abstract *
              </label>
              <textarea
                {...register('abstract', { 
                  required: 'Abstract is required',
                  minLength: { value: 100, message: 'Abstract must be at least 100 characters' }
                })}
                rows={6}
                className={`block w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors ${
                  errors.abstract ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Provide a comprehensive abstract of your research (minimum 100 characters)"
              />
              {errors.abstract && (
                <p className="text-sm text-red-600 mt-1">{errors.abstract.message}</p>
              )}
            </div>

            {/* Keywords */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Keywords *
              </label>
              <div className="flex space-x-2 mb-3">
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Add a keyword and press Enter"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  Add
                </button>
              </div>
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800"
                    >
                      {keyword}
                      <button
                        type="button"
                        onClick={() => removeKeyword(keyword)}
                        className="ml-2 text-indigo-600 hover:text-indigo-800"
                      >
                        <XMarkIcon className="h-4 w-4" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {keywords.length === 0 && (
                <p className="text-sm text-gray-500">Add at least one keyword to help categorize your research</p>
              )}
            </div>

            {/* Journal Selection */}
            <div className="mb-6">
              <label htmlFor="journal_id" className="block text-sm font-semibold text-gray-700 mb-2">
                Journal *
              </label>
              <select
                {...register('journal_id', { required: 'Journal selection is required' })}
                className={`block w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors ${
                  errors.journal_id ? 'border-red-300' : 'border-gray-300'
                }`}
                disabled={loading}
              >
                <option value="">Select a journal</option>
                {journals.map((journal) => (
                  <option key={journal.id} value={journal.id}>
                    {journal.name}
                  </option>
                ))}
              </select>
              {errors.journal_id && (
                <p className="text-sm text-red-600 mt-1">{errors.journal_id.message}</p>
              )}
            </div>

            {/* Submission Notes */}
            <div className="mb-6">
              <label htmlFor="submission_notes" className="block text-sm font-semibold text-gray-700 mb-2">
                Submission Notes
              </label>
              <textarea
                {...register('submission_notes')}
                rows={3}
                className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-colors"
                placeholder="Any additional notes for the editor (optional)"
              />
            </div>

            {/* File Upload */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Manuscript File *
              </label>
              {!uploadedFile && !isRevision && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
                  <PaperClipIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <span className="text-indigo-600 hover:text-indigo-700 font-medium">
                        Click to upload
                      </span>
                      <span className="text-gray-500"> or drag and drop</span>
                    </label>
                    <p className="text-sm text-gray-500 mt-1">PDF files only, max 10MB</p>
                  </div>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              )}
              {uploadedFile && (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <DocumentTextIcon className="h-8 w-8 text-gray-400" />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{uploadedFile.name}</p>
                        <p className="text-sm text-gray-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="text-red-600 hover:text-red-800"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}
              {isRevision && originalManuscript && (
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center">
                    <DocumentTextIcon className="h-8 w-8 text-gray-400" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">Current version: {originalManuscript.file_url?.split('/').pop() || 'manuscript.pdf'}</p>
                      <p className="text-sm text-gray-500">Upload a new file to replace the current version</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <label htmlFor="file-upload-revision" className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                      <PaperClipIcon className="h-4 w-4 mr-2" />
                      Upload New Version
                    </label>
                    <input
                      id="file-upload-revision"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Author Information */}
            <div className="mb-8 p-6 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Author Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <p className="text-sm text-gray-900">{user?.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-sm text-gray-900">{user?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Affiliation</label>
                  <p className="text-sm text-gray-900">{user?.affiliation}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <p className="text-sm text-gray-900">{user?.department}</p>
                </div>
              </div>
            </div>

            {/* Submission Guidelines */}
            <div className="mb-8 p-6 bg-blue-50 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                <AcademicCapIcon className="h-5 w-5 mr-2" />
                Submission Guidelines
              </h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Manuscripts must be original research work</li>
                <li>• File format: PDF only</li>
                <li>• Maximum file size: 10MB</li>
                <li>• Abstract must be between 100-300 words</li>
                <li>• Include at least 3 keywords</li>
                <li>• All authors must be affiliated with Faculty of Computing, University of Ibadan</li>
              </ul>
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/manuscripts')}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {isRevision ? 'Submitting Revision...' : 'Submitting...'}
                  </div>
                ) : (
                  isRevision ? 'Submit Revision' : 'Submit Manuscript'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ManuscriptSubmission;
