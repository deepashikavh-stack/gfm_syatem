import { useState } from 'react';
import { Mic, Image, ArrowRight } from 'lucide-react';

interface SubmissionCardProps {
  onSubmit: (data: { issue: string; photos: File[] }) => void;
  userName?: string;
}

export function SubmissionCard({ onSubmit, userName = 'User' }: SubmissionCardProps) {
  const [issue, setIssue] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedPhotos(Array.from(e.target.files));
    }
  };

  const handleSubmit = () => {
    onSubmit({ issue, photos: uploadedPhotos });
  };

  return (
    <div className="w-full max-w-md bg-[#5BA5A8]/90 backdrop-blur-sm rounded-3xl shadow-2xl pt-[40px] pr-[40px] pb-[30px] pl-[40px] p-[40px]">
      {/* Greeting */}
      <div className="text-center mb-6">
        <h2 className="text-white text-xl mb-1">Hi {userName.split(' ')[0]} !</h2>
        <p className="text-white/90 text-sm">We are here to help you</p>
      </div>

      {/* Issue Description Input */}
      <div className="mb-4">
        <textarea
          value={issue}
          onChange={e => setIssue(e.target.value)}
          placeholder="Describe the issue"
          className="w-full h-32 bg-white rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 resize-none text-sm"
        />
      </div>

      {/* Record Voice Button */}
      <button
        onClick={() => setIsRecording(!isRecording)}
        className="w-full bg-white rounded-xl px-4 py-3 mb-3 flex items-center gap-3 hover:bg-white/95 transition-colors"
      >
        <Mic className={`w-5 h-5 ${isRecording ? 'text-red-500' : 'text-[#5BA5A8]'}`} />
        <span className="text-gray-700 text-sm">
          {isRecording ? 'Recording...' : 'Record Voice'}
        </span>
      </button>

      {/* Upload Photos Button */}
      <label className="w-full bg-white rounded-xl px-4 py-3 mb-6 flex items-center gap-3 hover:bg-white/95 transition-colors cursor-pointer block">
        <Image className="w-5 h-5 text-[#5BA5A8]" />
        <span className="text-gray-700 text-sm">
          {uploadedPhotos.length > 0
            ? `${uploadedPhotos.length} photo(s) selected`
            : 'Upload photos'}
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handlePhotoUpload}
          className="hidden"
        />
      </label>

      {/* Submit Button */}
      <div className="flex justify-center">
        <button
          onClick={handleSubmit}
          className="bg-white rounded-full px-8 py-2.5 flex items-center gap-2 hover:bg-white/95 transition-colors shadow-md"
        >
          <span className="text-[#5BA5A8] text-sm">Submit</span>
          <ArrowRight className="w-4 h-4 text-[#5BA5A8]" />
        </button>
      </div>
    </div>
  );
}