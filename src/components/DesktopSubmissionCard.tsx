import { useState } from 'react';
import { Mic, Image, Upload } from 'lucide-react';

interface DesktopSubmissionCardProps {
  onSubmit: (data: {
    employeeCode: string;
    designation: string;
    department: string;
    contactNumber: string;
    issueDescription: string;
    photos: File[]
  }) => void;
}

export function DesktopSubmissionCard({ onSubmit }: DesktopSubmissionCardProps) {
  const [formData, setFormData] = useState({
    employeeCode: '',
    designation: '',
    department: '',
    contactNumber: '',
    issueDescription: '',
  });
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedPhotos(Array.from(e.target.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    onSubmit({
      ...formData,
      photos: uploadedPhotos
    });
  };

  return (
    <div className="w-full max-w-5xl bg-white rounded-xl shadow-xl p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-[#1F3A93] text-3xl mb-2">Job Request</h1>
        <p className="text-gray-600">Please fill in the details below</p>
      </div>

      {/* Form Grid */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Requester Details Section */}
        <div className="col-span-2">
          <h3 className="text-gray-900 text-lg mb-4 pb-2 border-b-2 border-gray-200">
            Requester Details
          </h3>
        </div>

        {/* Employee Code */}
        <div>
          <label className="block text-gray-700 mb-2">Employee Code</label>
          <input
            type="text"
            name="employeeCode"
            value={formData.employeeCode}
            onChange={handleChange}
            readOnly
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
            placeholder="Auto-filled"
          />
        </div>

        {/* Designation */}
        <div>
          <label className="block text-gray-700 mb-2">Designation</label>
          <input
            type="text"
            name="designation"
            value={formData.designation}
            onChange={handleChange}
            readOnly
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
            placeholder="Auto-filled"
          />
        </div>

        {/* Department */}
        <div>
          <label className="block text-gray-700 mb-2">Department</label>
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            readOnly
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
            placeholder="Auto-filled"
          />
        </div>

        {/* Contact Number */}
        <div>
          <label className="block text-gray-700 mb-2">Contact Number</label>
          <input
            type="tel"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleChange}
            readOnly
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
            placeholder="Auto-filled"
          />
        </div>

        {/* Issue Description */}
        <div className="col-span-2">
          <h3 className="text-gray-900 text-lg mb-4 pb-2 border-b-2 border-gray-200 mt-4">
            Issue Description
          </h3>
          <textarea
            name="issueDescription"
            value={formData.issueDescription}
            onChange={handleChange}
            placeholder="Describe the issue in detail..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2F80ED] focus:border-transparent resize-none"
            rows={6}
          />
        </div>

        {/* Media Upload Section */}
        <div className="col-span-2">
          <h3 className="text-gray-900 text-lg mb-4 pb-2 border-b-2 border-gray-200">
            Media Upload
          </h3>
        </div>

        {/* Photo Upload */}
        <label className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-[#2F80ED] hover:bg-blue-50 transition-all cursor-pointer">
          <div className="flex flex-col items-center gap-3">
            <div className="bg-[#2F80ED] p-4 rounded-full">
              <Image className="w-8 h-8 text-white" />
            </div>
            <div className="text-center">
              <p className="text-gray-900">Upload Photos</p>
              <p className="text-sm text-gray-500 mt-1">
                {uploadedPhotos.length > 0
                  ? `${uploadedPhotos.length} photo(s) selected`
                  : 'Click to select photos'}
              </p>
            </div>
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </label>

        {/* Voice Recording */}
        <button
          onClick={() => setIsRecording(!isRecording)}
          className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-[#2F80ED] hover:bg-blue-50 transition-all"
        >
          <div className="flex flex-col items-center gap-3">
            <div className={`${isRecording ? 'bg-red-500' : 'bg-[#2F80ED]'} p-4 rounded-full`}>
              <Mic className="w-8 h-8 text-white" />
            </div>
            <div className="text-center">
              <p className="text-gray-900">
                {isRecording ? 'Recording...' : 'Record Voice'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {isRecording ? 'Click to stop' : 'Click to record'}
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Submit Button */}
      <div className="flex justify-center pt-6">
        <button
          onClick={handleSubmit}
          className="bg-[#2F80ED] text-white px-12 py-4 rounded-lg hover:bg-[#1F6FD4] transition-colors shadow-lg flex items-center gap-3"
        >
          <span className="text-lg">Submit</span>
          <Upload className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
