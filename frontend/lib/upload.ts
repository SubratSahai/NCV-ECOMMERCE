import api from '@/lib/api'

/**
 * Uploads an image or PDF certificate file (up to 15 MB) to the backend and
 * returns the public URL and detected file type.
 */
export async function uploadAdminAssetFile(
  file: File
): Promise<{ url: string; file_type: 'image' | 'pdf' }> {
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Please choose a file smaller than 15 MB.')
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read selected file'))
    reader.readAsDataURL(file)
  })

  const { data } = await api.post('/admin/upload-file', {
    filename: file.name,
    data_url: dataUrl,
  })

  const uploadedUrl = data?.data?.url as string | undefined
  const fileType = (data?.data?.file_type as 'image' | 'pdf' | undefined) ??
    (file.type === 'application/pdf' ? 'pdf' : 'image')

  if (!uploadedUrl) {
    throw new Error('Server did not return an uploaded file URL')
  }
  return { url: uploadedUrl, file_type: fileType }
}

/**
 * Convenience wrapper for uploading an image file (under 5 MB) in Admin forms.
 */
export async function uploadAdminImageFile(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Please choose an image smaller than 5 MB.')
  }
  const res = await uploadAdminAssetFile(file)
  return res.url
}
