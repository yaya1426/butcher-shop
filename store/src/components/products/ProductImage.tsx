import type { Product } from '../../api/catalog.ts'
import { MeatDrawing } from './MeatDrawing.tsx'
import styles from './ProductImage.module.css'

/** Takes its size from the box around it, so nothing moves when the photo arrives. */
export function ProductImage({ product }: { product: Product }) {
  return (
    <div className={styles.box}>
      {product.imageUrl ? (
        <img src={product.imageUrl} alt="" loading="lazy" className={styles.photo} />
      ) : (
        <MeatDrawing cut={product.variant.name} />
      )}
    </div>
  )
}
