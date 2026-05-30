import React from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import axios from "axios";

type CSVFileImportProps = {
  url: string;
  title: string;
};

export default function CSVFileImport({ url, title }: CSVFileImportProps) {
  const [file, setFile] = React.useState<File>();
  const [status, setStatus] = React.useState<
    "idle" | "uploading" | "uploaded" | "error"
  >("idle");

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setFile(file);
      setStatus("idle");
    }
  };

  const removeFile = () => {
    setFile(undefined);
    setStatus("idle");
  };

  const uploadFile = async () => {
    console.log("uploadFile to", url);

    if (!file) {
      return;
    }

    try {
      setStatus("uploading");
      const authorizationToken = localStorage.getItem("authorization_token");

      const response = await axios.get<string>(url, {
        params: {
          name: file.name,
        },
        headers: authorizationToken
          ? {
              Authorization: `Basic ${authorizationToken}`,
            }
          : undefined,
      });

      await fetch(response.data, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": "text/csv",
        },
      });

      setFile(undefined);
      setStatus("uploaded");
    } catch (error: unknown) {
      console.error("Failed to upload CSV file", error);
      setStatus("error");
    }
  };
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {!file ? (
        <input type="file" accept=".csv,text/csv" onChange={onFileChange} />
      ) : (
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="body2">{file.name}</Typography>
          <Button size="small" onClick={removeFile}>
            Remove file
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={uploadFile}
            disabled={status === "uploading"}
          >
            {status === "uploading" ? "Uploading..." : "Upload file"}
          </Button>
        </Box>
      )}
      {status === "uploaded" && (
        <Typography variant="body2" color="success.main">
          File uploaded
        </Typography>
      )}
      {status === "error" && (
        <Typography variant="body2" color="error">
          Upload failed
        </Typography>
      )}
    </Box>
  );
}
