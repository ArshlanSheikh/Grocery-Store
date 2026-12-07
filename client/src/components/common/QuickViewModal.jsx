import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Plus, Minus, ShoppingCart, Star, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart, openCartDrawer } from '../../store/cartSlice';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';
import ResponsiveModal from './ResponsiveModal';

const QuickViewModal = ({ product, onClose }) => {
  const dispatch = useDispatch();
  const packOptions = product?.packOptions?.length
    ? product.packOptions
    : [
        {
          label: product?.unitLabel,
          regularPrice: product?.regularPrice,
          discountedPrice: product?.discountedPrice,
        },
      ];

  const [selectedPack, setSelectedPack] = useState(packOptions[0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      const nextPacks = product.packOptions?.length
        ? product.packOptions
        : [
            {
              label: product.unitLabel,
              regularPrice: product.regularPrice,
              discountedPrice: product.discountedPrice,
            },
          ];
      setSelectedPack(nextPacks[0]);
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const step = product.isLooseItem ? 0.5 : 1;

  const handleAddToCart = async () => {
    try {
      await dispatch(
        addToCart({
          product,
          quantity,
          selectedUnitLabel: selectedPack.label,
        })
      ).unwrap();
      toast.success(`Added ${product.name} to cart`);
      onClose();
      dispatch(openCartDrawer());
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <ResponsiveModal
      open={Boolean(product)}
      onClose={onClose}
      title={product.name}
      subtitle={product.brand}
      maxWidthClass="sm:max-w-2xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-surface p-4 rounded-2xl flex items-center justify-center">
          <img
            src={resolveImageUrl(product.images?.[0])}
            alt={product.name}
            className="w-full aspect-[4/3] max-h-60 object-cover rounded-xl"
          />
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 flex-wrap text-xs text-gray-500 mb-2">
            <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              {product.ratingsAverage?.toFixed(1) || '4.5'}
            </span>
            <span>({product.ratingsCount} ratings)</span>
            <span>• SKU: {product.sku}</span>
          </div>

          <div className="flex items-baseline gap-2.5 mb-3 flex-wrap">
            <span className="text-2xl font-extrabold text-primary-dark">
              {formatPrice(selectedPack?.discountedPrice)}
            </span>
            {selectedPack?.regularPrice > selectedPack?.discountedPrice && (
              <span className="text-sm text-gray-400 line-through">
                {formatPrice(selectedPack.regularPrice)}
              </span>
            )}
          </div>

          <p className="text-sm text-gray-600 line-clamp-3 mb-4">{product.description}</p>

          <div className="mb-4">
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">Pack Size</label>
            <div className="flex flex-wrap gap-2">
              {packOptions.map((pack) => (
                <button
                  key={pack.label}
                  type="button"
                  onClick={() => setSelectedPack(pack)}
                  className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition ${
                    selectedPack?.label === pack.label
                      ? 'bg-primary-dark text-white border-primary-dark'
                      : 'bg-white text-ink border-gray-200 hover:border-primary'
                  }`}
                >
                  {pack.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 mt-auto pt-2">
            <div className="flex items-center border border-gray-200 rounded-xl bg-surface">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(step, Number((q - step).toFixed(2))))}
                className="w-10 h-11 flex items-center justify-center text-gray-600 hover:text-primary"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-sm font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, Number((q + step).toFixed(2))))
                }
                className="w-10 h-11 flex items-center justify-center text-gray-600 hover:text-primary"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="btn-primary flex-1"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <Link
            to={`/product/${product.slug}`}
            onClick={onClose}
            className="mt-3 text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 min-h-[36px]"
          >
            View full product details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default QuickViewModal;
