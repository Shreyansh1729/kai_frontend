import React from 'react';
import Webcam from 'react-webcam';

const WebcamView = ({ onCapture, isEnabled }) => {
  const webcamRef = React.useRef(null);
  
  // This function will be passed up to the parent to trigger a frame capture
  const captureFrame = () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        // Convert the base64 image to a Blob to be sent as a file
        fetch(imageSrc)
          .then(res => res.blob())
          .then(blob => {
            onCapture(blob);
          });
      }
    }
  };

  // Expose the capture function to the parent component via a ref
  React.useImperativeHandle(React.forwardedRef, () => ({
    captureFrame
  }));

  if (!isEnabled) {
    return <div className="webcam-disabled">Camera is off</div>;
  }

  return (
    <div className="webcam-container">
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        width="100%"
        mirrored={true}
      />
    </div>
  );
};

export default React.forwardRef(WebcamView);