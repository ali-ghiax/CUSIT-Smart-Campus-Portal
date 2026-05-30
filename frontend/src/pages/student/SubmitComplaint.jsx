import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import TextArea from '../../components/TextArea';
import { complaintService } from '../../services/complaintService';
import { getErrorMessage } from '../../services/api';

const categories = ['IT Support', 'Hostel', 'Transport', 'Examination', 'Accounts', 'Academics', 'Library', 'Other'];
const priorities = ['Low', 'Medium', 'High', 'Urgent'];

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { priority: 'Medium', category: 'IT Support' } });

  const onSubmit = async (values) => {
    try {
      await complaintService.create(values);
      toast.success('Complaint submitted');
      navigate('/student/complaints');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="page-kicker">Complaint workflow</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Submit a new complaint</h1>
        <p className="mt-2 text-sm text-slate-500">Active duplicate complaints with the same title and category are automatically prevented.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
        <div className="grid gap-4 md:grid-cols-2">
          <FormInput className="md:col-span-2" label="Complaint title" error={errors.title?.message} {...register('title', { required: 'Title is required', minLength: { value: 5, message: 'Title is too short' } })} />
          <FormSelect label="Category" options={categories} error={errors.category?.message} {...register('category', { required: 'Category is required' })} />
          <FormSelect label="Priority" options={priorities} error={errors.priority?.message} {...register('priority', { required: 'Priority is required' })} />
          <TextArea className="md:col-span-2" label="Detailed description" error={errors.description?.message} {...register('description', { required: 'Description is required', minLength: { value: 20, message: 'Description must be at least 20 characters' } })} />
        </div>
        <div className="mt-6 flex justify-end">
          <button type="submit" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit complaint'} <Send size={18} /></button>
        </div>
      </form>
    </div>
  );
};

export default SubmitComplaint;
