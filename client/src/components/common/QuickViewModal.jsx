import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { X, Plus, Minus, ShoppingCart, Star, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart, openCartDrawer } from '../../store/cartSlice';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';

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
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-500 hover:text-ink"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-surface p-6 flex items-center justify-center">
          <img
            src={resolveImageUrl(product.images?.[0])}
            alt={product.name}
            className="w-full max-h-64 object-cover rounded-2xl"
          />
        </div>

        <div className="p-6 flex flex-col">
          <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">
            {product.brand}
          </div>
          <h3 className="text-xl font-extrabold text-ink mb-2">{product.name}</h3>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              {product.ratingsAverage?.toFixed(1)}
            </span>
            <span>({product.ratingsCount} ratings)</span>
            <span>• SKU: {product.sku}</span>
          </div>

          <div className="flex items-baseline gap-2.5 mb-3">
            <span className="text-2xl font-extrabold text-primary-dark">
              {formatPrice(selectedPack.discountedPrice)}
            </span>
            {selectedPack.regularPrice > selectedPack.discountedPrice && (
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    selectedPack.label === pack.label
                      ? 'bg-primary-dark text-white border-primary-dark'
                      : 'bg-white text-ink border-gray-200 hover:border-primary'
                  }`}
                >
                  {pack.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 mt-auto pt-2">
            <div className="flex items-center border border-gray-200 rounded-xl">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(step, Number((q - step).toFixed(2))))}
                className="p-2.5 text-gray-600 hover:text-primary"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, Number((q + step).toFixed(2))))
                }
                className="p-2.5 text-gray-600 hover:text-primary"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="flex-1 py-2.5 px-4 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary-dark disabled:bg-gray-200 transition flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <Link
            to={`/product/${product.slug}`}
            onClick={onClose}
            className="mt-3 text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            View full product details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
