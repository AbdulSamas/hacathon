import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const RegistrationForm = () => {
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      registration_type: 'Solo',
      status: 'Student'
    }
  });

  const [toast, setToast] = useState(null);

  const watchType = watch('registration_type');
  const watchStatus = watch('status');

  const onSubmit = async (data) => {
    try {
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong. Try again.');
      }
      
      setToast({ type: 'success', message: result.message || 'Registration successful! Entering the Matrix...' });
      reset();
    } catch (error) {
      console.error(error);
      setToast({ type: 'error', message: error.message || 'Something went wrong. Try again.' });
    }
    
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 flex flex-col justify-center items-center">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-6 py-4 rounded-xl glass-card border-l-4 ${toast.type === 'success' ? 'border-l-neon-green' : 'border-l-red-500'}`}
          >
            {toast.type === 'success' ? <CheckCircle className="text-neon-green" /> : <AlertTriangle className="text-red-500" />}
            <span className="text-sm font-inter tracking-wide">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card w-full max-w-3xl p-8 sm:p-12 relative overflow-hidden"
      >
        {/* Decorative Grid */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(rgba(0,255,65,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,65,0.03)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col items-center mb-10 text-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
              className="inline-block p-4 rounded-full border border-neon-green/30 hover:border-neon-green mb-4 shadow-[0_0_15px_rgba(0,255,65,0.2)]"
            >
              <Terminal className="text-neon-green w-8 h-8" />
            </motion.div>
            <h1 className="text-3xl sm:text-4xl font-black font-orbitron neon-text mb-2 tracking-wider uppercase">Init_Sequence</h1>
            <p className="text-gray-400 font-inter max-w-md mx-auto">Join the cyber revolution. Register for the upcoming Hackathon.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Registration Type Toggle */}
            <div className="grid grid-cols-2 gap-4">
              <label 
                className={`relative cursor-pointer touch-target flex items-center justify-center rounded-lg border transition-all duration-300 font-orbitron tracking-widest uppercase ${watchType === 'Solo' ? 'border-neon-green bg-neon-green/10 text-neon-green shadow-sm shadow-neon-green/50' : 'border-gray-800 bg-black text-gray-500 hover:border-neon-green/50 hover:text-neon-green/70'}`}
              >
                <input type="radio" value="Solo" {...register('registration_type')} className="sr-only" />
                <span>Solo Element</span>
              </label>
              
              <label 
                className={`relative cursor-pointer touch-target flex items-center justify-center rounded-lg border transition-all duration-300 font-orbitron tracking-widest uppercase ${watchType === 'Team' ? 'border-neon-green bg-neon-green/10 text-neon-green shadow-sm shadow-neon-green/50' : 'border-gray-800 bg-black text-gray-500 hover:border-neon-green/50 hover:text-neon-green/70'}`}
              >
                <input type="radio" value="Team" {...register('registration_type')} className="sr-only" />
                <span>Team Array</span>
              </label>
            </div>

            <AnimatePresence mode="wait">
              {watchType === 'Team' && (
                <motion.div
                  key="team-fields"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div>
                    <label className="block text-xs font-orbitron text-neon-green mb-1 tracking-wider">Team Name_ *</label>
                    <input 
                      {...register('team_name', { required: watchType === 'Team' ? 'Team name is required' : false })}
                      className="input-field touch-target" 
                      placeholder="e.g. Cyber Punks"
                    />
                    {errors.team_name && <span className="text-red-500 text-xs mt-1 block">{errors.team_name.message}</span>}
                  </div>
                  <div>
                    <label className="block text-xs font-orbitron text-neon-green mb-1 tracking-wider">Team Members_ *</label>
                    <textarea 
                      {...register('team_members', { required: watchType === 'Team' ? 'Members are required' : false })}
                      className="input-field min-h-[100px]" 
                      placeholder="List all member names separated by commas"
                    />
                    {errors.team_members && <span className="text-red-500 text-xs mt-1 block">{errors.team_members.message}</span>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <hr className="border-neon-green/10" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-orbitron text-gray-400 mb-1 tracking-wider">Lead Name_ *</label>
                <input {...register('lead_name', { required: 'Name is required' })} className="input-field touch-target" placeholder="Jane Doe" />
                {errors.lead_name && <span className="text-red-500 text-xs mt-1 block">{errors.lead_name.message}</span>}
              </div>
              
              <div>
                <label className="block text-xs font-orbitron text-gray-400 mb-1 tracking-wider">Comms Link (Phone)_ *</label>
                <input {...register('phone', { required: 'Phone is required' })} className="input-field touch-target" placeholder="+1 (555) 000-0000" />
                {errors.phone && <span className="text-red-500 text-xs mt-1 block">{errors.phone.message}</span>}
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-xs font-orbitron text-gray-400 mb-1 tracking-wider">Email Address_ *</label>
                <input type="email" {...register('email', { required: 'Email is required' })} className="input-field touch-target" placeholder="hacker@matrix.net" />
                {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>}
              </div>

              {/* Status Section */}
              <div className="sm:col-span-2 space-y-4">
                <label className="block text-xs font-orbitron text-neon-green mb-1 tracking-wider">Current Status_</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer touch-target group">
                    <div className="w-5 h-5 rounded-full border border-gray-600 flex justify-center items-center group-hover:border-neon-green transition-colors">
                      {watchStatus === 'Student' && <div className="w-2.5 h-2.5 bg-neon-green rounded-full shadow-[0_0_5px_#00FF41]" />}
                    </div>
                    <input type="radio" value="Student" {...register('status')} className="sr-only" />
                    <span className={`text-sm tracking-wide ${watchStatus === 'Student' ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>Student</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer touch-target group">
                    <div className="w-5 h-5 rounded-full border border-gray-600 flex justify-center items-center group-hover:border-neon-green transition-colors">
                      {watchStatus === 'Working Professional' && <div className="w-2.5 h-2.5 bg-neon-green rounded-full shadow-[0_0_5px_#00FF41]" />}
                    </div>
                    <input type="radio" value="Working Professional" {...register('status')} className="sr-only" />
                    <span className={`text-sm tracking-wide ${watchStatus === 'Working Professional' ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>Working Pro</span>
                  </label>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {watchStatus === 'Student' ? (
                  <motion.div
                    key="student-field"
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0 }}
                    className="sm:col-span-2 origin-top"
                  >
                    <label className="block text-xs font-orbitron text-gray-400 mb-1 tracking-wider">Course / Degree_ *</label>
                    <input {...register('course', { required: watchStatus === 'Student' ? 'Course is required' : false })} className="input-field touch-target" placeholder="B.Sc. Computer Science" />
                    {errors.course && <span className="text-red-500 text-xs mt-1 block">{errors.course.message}</span>}
                  </motion.div>
                ) : (
                  <motion.div
                    key="working-fields"
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0 }}
                    className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6 origin-top"
                  >
                    <div>
                      <label className="block text-xs font-orbitron text-gray-400 mb-1 tracking-wider">Company Name_ *</label>
                      <input {...register('company_name', { required: watchStatus === 'Working Professional' ? 'Company is required' : false })} className="input-field touch-target" placeholder="CyberDyne Systems" />
                      {errors.company_name && <span className="text-red-500 text-xs mt-1 block">{errors.company_name.message}</span>}
                    </div>
                    <div>
                      <label className="block text-xs font-orbitron text-gray-400 mb-1 tracking-wider">Job Role_ *</label>
                      <input {...register('job_role', { required: watchStatus === 'Working Professional' ? 'Role is required' : false })} className="input-field touch-target" placeholder="Security Engineer" />
                      {errors.job_role && <span className="text-red-500 text-xs mt-1 block">{errors.job_role.message}</span>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Socials */}
              <div className="sm:col-span-2 pt-4 border-t border-neon-green/10">
                <label className="block text-xs font-orbitron text-neon-green mb-4 tracking-wider">Digital Footprint (Optional)_</label>
                <div className="space-y-4">
                  <div className="flex bg-black/50 border border-neon-green/30 rounded-lg overflow-hidden group focus-within:border-neon-green focus-within:shadow-[0_0_10px_rgba(0,255,65,0.3)] transition-all">
                    <span className="bg-neon-green/10 px-4 py-3 text-gray-400 text-sm border-r border-neon-green/30 flex items-center">instagram.com/</span>
                    <input {...register('instagram')} className="w-full bg-transparent px-4 py-3 text-white placeholder-gray-600 focus:outline-none touch-target" placeholder="handle" />
                  </div>
                  
                  <div className="flex bg-black/50 border border-neon-green/30 rounded-lg overflow-hidden group focus-within:border-neon-green focus-within:shadow-[0_0_10px_rgba(0,255,65,0.3)] transition-all">
                    <span className="bg-neon-green/10 px-4 py-3 text-gray-400 text-sm border-r border-neon-green/30 flex items-center">linkedin.com/in/</span>
                    <input {...register('linkedin')} className="w-full bg-transparent px-4 py-3 text-white placeholder-gray-600 focus:outline-none touch-target" placeholder="handle" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="neon-button w-full flex justify-center items-center gap-2 touch-target"
              >
                {isSubmitting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-neon-green border-t-transparent rounded-full"
                  />
                ) : (
                  <>Execute Registration <CheckCircle className="w-5 h-5" /></>
                )}
              </button>
            </div>
            
            <div className="text-center mt-6">
              <Link to="/admin" className="text-xs text-gray-600 font-orbitron hover:text-neon-green/80 transition-colors uppercase tracking-widest">
                 Access Admin Root_
              </Link>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default RegistrationForm;
