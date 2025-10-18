import QuestionnaireForm from '../components/assessment/QuestionnaireForm';
import WorkflowProgress from '../components/common/WorkflowProgress';
import useStepGuard from '../hooks/useStepGuard';

const AssessmentPage = () => {
  // Ensure user completed Organization Profile before accessing Assessment
  useStepGuard(2);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB', padding: '2rem' }}>
      <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
        <WorkflowProgress currentStep={2} />
        <QuestionnaireForm />
      </div>
    </div>
  );
};

export default AssessmentPage;