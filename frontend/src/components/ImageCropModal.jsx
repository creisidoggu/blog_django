import { useState, useRef } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

function ImageCropModal({ imageUrl, onSave, onCancel }) {
  const [crop, setCrop] = useState({
    unit: '%',
    width: 90,
    aspect: 16 / 9, // Proporción por defecto
  });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const imgRef = useRef(null);

  const getCroppedImg = async () => {
    if (!completedCrop || !imgRef.current) return null;

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          console.error('Canvas is empty');
          return;
        }
        blob.name = 'cropped-image.jpg';
        resolve(blob);
      }, 'image/jpeg', 0.95);
    });
  };

  const handleSave = async () => {
    const croppedBlob = await getCroppedImg();
    if (croppedBlob) {
      const file = new File([croppedBlob], 'cropped-image.jpg', { type: 'image/jpeg' });
      onSave(file, URL.createObjectURL(croppedBlob));
    }
  };

  const handleAspectChange = (ratio) => {
    setAspectRatio(ratio);
    // Reset the crop when changing aspect ratio
    setCrop({
      unit: '%',
      width: 90,
      height: ratio ? 90 / ratio : 90, // Calculate height based on ratio
      x: 0,
      y: 0,
      aspect: ratio
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">
              Recortar Imagen
            </h3>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Selector de Proporción */}
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              onClick={() => handleAspectChange(16 / 9)}
              className={`px-3 py-1 text-sm rounded ${
                aspectRatio === 16 / 9
                  ? 'bg-secondary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              16:9 (Landscape)
            </button>
            <button
              onClick={() => handleAspectChange(4 / 3)}
              className={`px-3 py-1 text-sm rounded ${
                aspectRatio === 4 / 3
                  ? 'bg-secondary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              4:3
            </button>
            <button
              onClick={() => handleAspectChange(1)}
              className={`px-3 py-1 text-sm rounded ${
                aspectRatio === 1
                  ? 'bg-secondary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              1:1 (Cuadrado)
            </button>
            <button
              onClick={() => handleAspectChange(9 / 16)}
              className={`px-3 py-1 text-sm rounded ${
                aspectRatio === 9 / 16
                  ? 'bg-secondary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              9:16 (Portrait)
            </button>
            <button
              onClick={() => handleAspectChange(undefined)}
              className={`px-3 py-1 text-sm rounded ${
                !aspectRatio
                  ? 'bg-secondary text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Libre
            </button>
          </div>

          {/* Editor de Crop */}
          <div className="mb-4 bg-gray-100 rounded-lg p-4 flex justify-center max-h-[60vh] overflow-auto">
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspectRatio}
            >
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Crop preview"
                style={{ maxWidth: '100%', maxHeight: '60vh' }}
              />
            </ReactCrop>
          </div>

          {/* Botones de Acción */}
          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium text-white bg-secondary rounded-md hover:bg-blue-700"
            >
              Aplicar Recorte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImageCropModal;