import { useEffect, useRef, useState } from 'preact/hooks';
import { BUILTIN_IMAGES } from '../../assets/images';
import { T } from '../../texts';
import { deleteUserImage, listUserImages } from '../../storage/images';
import type { StoredImage } from '../../storage/db';
import { Btn, ConfirmDialog, Toast, TopBar, useLongPress } from '../components/common';
import { useThumbUrl } from '../hooks';
import { decodeImageFile, type DecodedImage } from '../image-utils';
import { playSound } from '../sound';

function Tile({
  imageId,
  name,
  onSelect,
  onDelete,
}: {
  imageId: string;
  name?: string;
  onSelect: () => void;
  onDelete?: () => void;
}) {
  const url = useThumbUrl(imageId);
  const handlers = useLongPress(() => {
    playSound('tap');
    onSelect();
  }, onDelete);
  return (
    <button
      type="button"
      class="tile"
      aria-label={name ?? 'Foto'}
      {...handlers}
      onContextMenu={(e) => e.preventDefault()}
    >
      {url && <img src={url} alt="" draggable={false} />}
    </button>
  );
}

export function ImagePicker(props: {
  onBack: () => void;
  onSelect: (id: string) => void;
  onNewImage: (img: DecodedImage) => void;
}) {
  const [userImages, setUserImages] = useState<StoredImage[]>([]);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);

  const refresh = () => listUserImages().then(setUserImages);
  useEffect(() => {
    void refresh();
  }, []);

  const onFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setBusy(true);
    try {
      props.onNewImage(await decodeImageFile(file));
    } catch {
      setToast(T.invalidImage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main class="screen">
      <TopBar title={T.chooseImage} onBack={props.onBack} />
      <div class="scroll">
        <div class="add-row">
          <Btn
            icon="📷"
            variant="primary"
            label={T.camera}
            disabled={busy}
            onClick={() => camRef.current?.click()}
          />
          <Btn
            icon="🖼️"
            variant="primary"
            label={T.gallery}
            disabled={busy}
            onClick={() => galRef.current?.click()}
          />
          <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
          <input
            ref={galRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            hidden
            onChange={onFile}
          />
        </div>
        {userImages.length > 0 && (
          <>
            <h2 class="section-title">{T.myImages}</h2>
            <div class="tiles">
              {userImages.map((img) => (
                <Tile
                  key={img.id}
                  imageId={img.id}
                  onSelect={() => props.onSelect(img.id)}
                  onDelete={() => setToDelete(img.id)}
                />
              ))}
            </div>
          </>
        )}
        <h2 class="section-title">{T.builtinImages}</h2>
        <div class="tiles">
          {BUILTIN_IMAGES.map((img) => (
            <Tile key={img.id} imageId={img.id} name={img.name} onSelect={() => props.onSelect(img.id)} />
          ))}
        </div>
      </div>
      {toDelete && (
        <ConfirmDialog
          icon="🗑️"
          text={T.deleteImageQ}
          yes={T.delete}
          no={T.cancel}
          onNo={() => setToDelete(null)}
          onYes={async () => {
            await deleteUserImage(toDelete);
            setToDelete(null);
            await refresh();
          }}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </main>
  );
}
