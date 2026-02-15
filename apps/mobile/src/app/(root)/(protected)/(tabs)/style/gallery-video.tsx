import {
  FocusAwareStatusBar,
  Gallery,
  SafeAreaView,
  ScrollView,
  Text,
  Video,
  View,
} from '@/components/ui';

const images = [
  {
    id: '1',
    uri: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=2960&auto=format&fit=crop',
    title: 'Curious Cat',
  },
  {
    id: '2',
    uri: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?q=80&w=2012&auto=format&fit=crop',
    title: 'Sleepy Kitten',
  },
  {
    id: '3',
    uri: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?q=80&w=987&auto=format&fit=crop',
    title: 'Playful Cat',
  },
  {
    id: '4',
    uri: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?q=80&w=2070&auto=format&fit=crop',
    title: 'Orange Tabby',
  },
  {
    id: '5',
    uri: 'https://images.unsplash.com/photo-1529778873920-4da4926a72c2?q=80&w=1064&auto=format&fit=crop',
    title: 'Fluffy Cat',
  },
  {
    id: '6',
    uri: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?q=80&w=2334&auto=format&fit=crop',
    title: 'Adorable Kitten',
  },
];

export default function GalleryVideoDemoScreen() {
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Video</Text>
              <Video
                source={{
                  uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                }}
                style={{ width: '100%', height: 200, borderRadius: 8 }}
                nativeControls={true}
                autoPlay={false}
                loop={false}
              />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Gallery - 4 Columns</Text>
              <Gallery
                items={images}
                columns={4}
                spacing={0}
                borderRadius={0}
                aspectRatio={1}
              />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Gallery - 3 Columns</Text>
              <Gallery
                items={images.slice(0, 6)}
                columns={3}
                spacing={12}
                borderRadius={8}
                aspectRatio={1.2}
              />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Gallery - Overlay</Text>
              <Gallery
                items={images}
                columns={2}
                aspectRatio={1}
                renderCustomOverlay={(item) => (
                  <View
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      backgroundColor: 'rgba(0,0,0,0.7)',
                      borderRadius: 12,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                    }}
                  >
                    <Text
                      className="text-xs font-bold"
                      style={{ color: 'white' }}
                    >
                      {item.title}
                    </Text>
                  </View>
                )}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
