import { StudyTools } from '@/components/sections/study-tools';
import { Differentiators } from '@/components/sections/differentiators';
import { PlaceholderPage } from '@/components/placeholder-page';

export default function FeaturesPage() {
    return (
        <div className="pt-16">
            <PlaceholderPage title="Features" description="Explore the powerful tools that make QuizPro the ultimate learning platform."/>
            <StudyTools />
            <Differentiators />
        </div>
    );
}
