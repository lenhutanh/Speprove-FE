import { EmojiPicker as Picker } from 'frimousse'

const COLUMNS = 6

/** The emoji are characters drawn by the device, only their names are loaded. */
export default function EmojiPicker({
  onPick,
}: {
  onPick: (emoji: string) => void
}) {
  return (
    <Picker.Root
      locale='vi'
      columns={COLUMNS}
      onEmojiSelect={({ emoji }) => onPick(emoji)}
      className='flex h-80 flex-col gap-2'
    >
      <Picker.Search
        placeholder='Tìm emoji'
        aria-label='Tìm emoji'
        className='border-input focus-visible:ring-ring/50 h-11 rounded-xl border bg-transparent px-3.5 text-base outline-none focus-visible:ring-[3px]'
      />
      <Picker.Viewport className='relative flex-1 outline-hidden'>
        <Picker.Loading className='text-muted-foreground absolute inset-0 grid place-items-center text-sm'>
          Đang tải
        </Picker.Loading>
        <Picker.Empty className='text-muted-foreground absolute inset-0 grid place-items-center text-sm'>
          Không có emoji nào khớp.
        </Picker.Empty>
        <Picker.List
          className='pb-1 select-none'
          components={{
            CategoryHeader: ({ category, ...props }) => (
              <div
                {...props}
                className='bg-popover text-muted-foreground px-1.5 py-2 text-[13px] font-semibold'
              >
                {category.label}
              </div>
            ),
            Emoji: ({ emoji, ...props }) => (
              <button
                {...props}
                className='data-active:bg-accent grid size-11 cursor-pointer place-items-center rounded-lg text-2xl'
              >
                {emoji.emoji}
              </button>
            ),
          }}
        />
      </Picker.Viewport>
    </Picker.Root>
  )
}
