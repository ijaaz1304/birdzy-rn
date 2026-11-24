#import <React/RCTBridgeModule.h>
@interface RCT_EXTERN_MODULE(BirdCrop, NSObject)
RCT_EXTERN_METHOD(exportEditedCrop:(NSString *)uri
                  options:(NSDictionary *)options
                  withResolver:(RCTPromiseResolveBlock)resolve
                  withRejecter:(RCTPromiseRejectBlock)reject)
@end
