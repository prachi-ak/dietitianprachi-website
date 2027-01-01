import { Mail, Linkedin, Instagram } from 'lucide-react';
import ContactForm from './ContactForm';

export default function Contact() {
  return (
    <section id="contact" className="py-16 md:py-24 bg-sage-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">
          <div>
            <p className="section-label">Contact</p>
            <h2 className="section-heading text-4xl mb-6">Get in Touch</h2>
            <p className="font-sans text-sage-600 text-base leading-relaxed mb-8">
              For any questions not covered in the FAQ, or to discuss a corporate nutrition
              programme, please reach out directly. Prachi aims to respond within one business
              day.
            </p>

            <div className="flex flex-col gap-5">
              <a
                href="mailto:prachi@dietitianprachi.com"
                className="flex items-center gap-4 group"
              >
                <div className="w-10 h-10 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center flex-shrink-0 group-hover:bg-sage-200 transition-colors">
                  <Mail size={16} className="text-sage-600" />
                </div>
                <div>
                  <p className="font-sans text-xs text-sage-600 uppercase tracking-widest mb-0.5">Email</p>
                  <p className="font-sans text-sm text-sage-700 group-hover:text-sage-500 transition-colors">
                    prachi@dietitianprachi.com
                  </p>
                </div>
              </a>

              <a
                href="https://www.linkedin.com/in/prachi-acharekar-97a45133/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group"
              >
                <div className="w-10 h-10 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center flex-shrink-0 group-hover:bg-sage-200 transition-colors">
                  <Linkedin size={16} className="text-sage-600" />
                </div>
                <div>
                  <p className="font-sans text-xs text-sage-600 uppercase tracking-widest mb-0.5">LinkedIn</p>
                  <p className="font-sans text-sm text-sage-700 group-hover:text-sage-500 transition-colors">
                    Prachi Acharekar
                  </p>
                </div>
              </a>

              <a
                href="https://www.instagram.com/prachi.acharekar?igsh=czdjYTdkM3Qyb2R2"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group"
              >
                <div className="w-10 h-10 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center flex-shrink-0 group-hover:bg-sage-200 transition-colors">
                  <Instagram size={16} className="text-sage-600" />
                </div>
                <div>
                  <p className="font-sans text-xs text-sage-600 uppercase tracking-widest mb-0.5">Instagram</p>
                  <p className="font-sans text-sm text-sage-700 group-hover:text-sage-500 transition-colors">
                    @prachi.acharekar
                  </p>
                </div>
              </a>
            </div>
          </div>

          <div className="bg-white border border-sage-100 rounded-lg p-8">
            <h3 className="font-serif text-sage-800 text-xl mb-6">Send a Message</h3>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
