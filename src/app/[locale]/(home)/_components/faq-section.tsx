import { Container } from '@/components/layout'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const QUESTIONS = [
  {
    question: 'Điểm AI chấm có phải điểm IELTS chính thức không?',
    answer:
      'Không. Đây là ước lượng để bạn biết mình đang yếu ở đâu và tiến bộ ra sao.',
  },
  {
    question: 'Mình chưa biết band của mình thì sao?',
    answer:
      'Bạn làm bài đo trình độ miễn phí, hoặc cứ vào luyện: sau 5 câu trả lời Speprove tự tính điểm xuất phát.',
  },
  {
    question: 'Bận quá, mình lỡ mất vài buổi thì có phải học bù không?',
    answer:
      'Không. Buổi bị lỡ chờ bạn tới hết tuần, sau đó tuần mới được xếp lại theo điểm gần nhất của bạn.',
  },
  {
    question: 'Nạp credit bằng cách nào?',
    answer:
      'Quét mã QR để chuyển khoản. Credit vào tài khoản ngay khi ngân hàng xác nhận.',
  },
]

export function FaqSection() {
  return (
    <section>
      <Container className='pt-10 pb-14 lg:pb-22'>
        <h2 className='mb-6 text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-tight'>
          Trước khi bắt đầu
        </h2>
        <Accordion type='multiple' className='border-y'>
          {QUESTIONS.map(({ question, answer }) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger className='min-h-15 items-center text-[17px] font-semibold'>
                {question}
              </AccordionTrigger>
              <AccordionContent className='text-muted-foreground max-w-[68ch] text-base'>
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </section>
  )
}
