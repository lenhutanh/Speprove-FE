'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ALLOWED_IMAGE_TYPES } from '@/constants'
import { useMobile } from '@/hooks'
import { cn } from 'cn'
import { Eye, Loader2, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'

export type UploadImageResult = {
  id: string
  url: string
}

export interface ImageUploadProps {
  itemLabel?: string
  currentImageUrl?: string | null
  fallback?: ReactNode
  disabled?: boolean
  shape?: 'circle' | 'rounded'
  align?: 'start' | 'center'
  imageClassName?: string
  accept?: string
  uploadImage: (file: File) => Promise<UploadImageResult>
  onChange?: (value: string | null) => void
  onUploaded?: (file: UploadImageResult) => void
  onRemoved?: () => void
  /** Stands beside the image, with a button that goes straight to the choice of a file */
  aside?: { title: string; chooseLabel: string; actions?: ReactNode }
}

export function ImageUpload({
  itemLabel = 'ảnh',
  currentImageUrl,
  fallback,
  disabled = false,
  shape = 'circle',
  align = 'start',
  imageClassName,
  accept = ALLOWED_IMAGE_TYPES.join(','),
  uploadImage,
  onChange,
  onUploaded,
  onRemoved,
  aside,
}: ImageUploadProps) {
  const isMobile = useMobile()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [previewOverride, setPreviewOverride] = useState<{
    base: string | null
    url: string | null
  } | null>(null)
  const baseImageUrl = currentImageUrl ?? null
  const previewUrl =
    previewOverride && previewOverride.base === baseImageUrl
      ? previewOverride.url
      : baseImageUrl
  const setPreviewUrl = (url: string | null) =>
    setPreviewOverride({ base: baseImageUrl, url })

  const [openDrawer, setOpenDrawer] = useState(false)
  const [openViewImage, setOpenViewImage] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl'

  const openFilePicker = () => {
    if (disabled || isUploading) return

    setOpenDrawer(false)

    setTimeout(() => {
      fileInputRef.current?.click()
    }, 100)
  }

  const handleViewImage = () => {
    if (!previewUrl) return

    setOpenDrawer(false)
    setOpenViewImage(true)
  }

  const handleRemove = () => {
    setOpenDrawer(false)
    setPreviewUrl(null)
    onChange?.(null)
    onRemoved?.()
  }

  const ImageButton = (
    <button
      type='button'
      disabled={disabled}
      aria-label={`Tùy chọn ${itemLabel}`}
      className={cn(
        'group relative outline-none',
        radiusClass,
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <Avatar
        className={cn(
          'h-40 w-40 shrink-0 overflow-hidden border shadow-sm transition-colors',
          !previewUrl &&
            shape === 'rounded' &&
            'bg-muted/30 hover:bg-muted/50 border-dashed shadow-none',
          radiusClass,
          !disabled && 'cursor-pointer',
          imageClassName,
        )}
      >
        <AvatarImage
          src={previewUrl ?? undefined}
          className={cn(
            'h-full w-full',
            shape === 'circle' ? 'object-cover' : 'object-contain',
          )}
        />
        <AvatarFallback
          className={cn(
            'text-6xl font-medium',
            !previewUrl && shape === 'rounded' && 'bg-transparent',
            radiusClass,
          )}
        >
          {fallback}
        </AvatarFallback>
      </Avatar>

      {isUploading && (
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center bg-black/45',
            radiusClass,
          )}
        >
          <Loader2 className='text-primary-foreground h-6 w-6 animate-spin' />
        </div>
      )}
    </button>
  )

  return (
    <>
      <div
        className={cn(
          'flex',
          aside ? 'items-center gap-4.5' : 'flex-col gap-3',
          !aside && (align === 'center' ? 'items-center' : 'items-start'),
        )}
      >
        {isMobile ? (
          <Drawer open={openDrawer} onOpenChange={setOpenDrawer}>
            <DrawerTrigger asChild>{ImageButton}</DrawerTrigger>

            <DrawerContent>
              <div className='space-y-2 p-4'>
                {previewUrl && (
                  <Button
                    type='button'
                    variant='ghost'
                    className='w-full justify-start gap-2'
                    disabled={!previewUrl}
                    onClick={handleViewImage}
                  >
                    <Eye className='h-4 w-4' />
                    {`Xem ${itemLabel}`}
                  </Button>
                )}

                <Button
                  type='button'
                  variant='ghost'
                  className='w-full justify-start gap-2'
                  disabled={disabled || isUploading}
                  onClick={openFilePicker}
                >
                  <Upload className='h-4 w-4' />
                  {`Chọn ${itemLabel}`}
                </Button>

                {previewUrl && (
                  <Button
                    type='button'
                    variant='ghost'
                    className='text-destructive hover:text-destructive w-full justify-start gap-2'
                    disabled={disabled || !previewUrl}
                    onClick={handleRemove}
                  >
                    <Trash2 className='h-4 w-4' />
                    {`Xoá ${itemLabel}`}
                  </Button>
                )}

                <Button
                  type='button'
                  variant='outline'
                  className='mt-2 w-full'
                  onClick={() => setOpenDrawer(false)}
                >
                  Huỷ
                </Button>
              </div>
            </DrawerContent>
          </Drawer>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>{ImageButton}</DropdownMenuTrigger>

            <DropdownMenuContent align='center' className='w-56'>
              {previewUrl && (
                <DropdownMenuItem
                  disabled={!previewUrl}
                  onClick={handleViewImage}
                >
                  <Eye className='mr-2 h-4 w-4' />
                  {`Xem ${itemLabel}`}
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                disabled={disabled || isUploading}
                onClick={openFilePicker}
              >
                <Upload className='mr-2 h-4 w-4' />
                {`Chọn ${itemLabel}`}
              </DropdownMenuItem>

              {previewUrl && (
                <DropdownMenuItem
                  disabled={disabled || !previewUrl}
                  className='text-destructive focus:text-destructive'
                  onClick={handleRemove}
                >
                  <Trash2 className='text-destructive mr-2 h-4 w-4' />
                  {`Xoá ${itemLabel}`}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {aside && (
          <div className='min-w-0'>
            <p className='font-semibold wrap-anywhere'>{aside.title}</p>
            <div className='flex flex-wrap gap-x-5.5'>
              <Button
                type='button'
                variant='link'
                disabled={disabled || isUploading}
                onClick={openFilePicker}
                className='h-11 p-0 text-[15px] font-semibold'
              >
                {aside.chooseLabel}
              </Button>
              {aside.actions}
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type='file'
          accept={accept}
          hidden
          disabled={disabled || isUploading}
          onChange={async (event) => {
            const file = event.target.files?.[0]
            if (!file) return

            try {
              setIsUploading(true)

              const uploadedFile = await uploadImage(file)
              onChange?.(uploadedFile.id)
              setPreviewUrl(uploadedFile.url)
              onUploaded?.(uploadedFile)
            } catch (error) {
              toast.error(
                error instanceof Error ? error.message : 'Upload thất bại',
              )
            } finally {
              setIsUploading(false)

              event.target.value = ''
            }
          }}
        />
      </div>

      <Dialog open={openViewImage} onOpenChange={setOpenViewImage}>
        <DialogContent className='max-w-md' showCloseButton={false}>
          {previewUrl && (
            <img
              src={previewUrl}
              alt={`${itemLabel.charAt(0).toUpperCase()}${itemLabel.slice(1)}`}
              className='max-h-[70vh] w-full rounded-lg object-contain'
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
